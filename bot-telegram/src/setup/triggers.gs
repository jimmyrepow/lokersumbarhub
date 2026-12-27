// Manajemen trigger Apps Script untuk siaran harian.

function triggerMinutesInZone_(timeText, zone) {
  var t = normalizeHhmm_(timeText || "16:00") || normalizeHhmm_("16:00");
  var z = String(zone || "Asia/Jakarta");
  var date = Utilities.formatDate(new Date(), "Asia/Jakarta", "yyyy-MM-dd");
  var target = new Date(date + "T" + t.text + ":00+07:00");
  var h = Number(Utilities.formatDate(target, z, "HH"));
  var m = Number(Utilities.formatDate(target, z, "mm"));
  return { hour: h, minute: m, text: h + ":" + (m < 10 ? "0" : "") + m };
}

function triggerScheduleSignature_(timeText) {
  var t = normalizeHhmm_(timeText || "16:00");
  if (!t) return "";
  var zone = Session.getScriptTimeZone ? Session.getScriptTimeZone() : "Asia/Jakarta";
  var local = triggerMinutesInZone_(t.text, zone);
  return t.text + "|" + zone + "|" + local.text;
}

function getAutoBroadcastTickTriggers_() {
  return ScriptApp.getProjectTriggers().filter(function (tr) {
    return tr.getHandlerFunction && tr.getHandlerFunction() === "autoBroadcastTick";
  });
}

function setupResetTickGuard() {
  var props = PropertiesService.getScriptProperties();
  props.deleteProperty("AUTO_BROADCAST_LAST_DATE");
  props.deleteProperty("AUTO_BROADCAST_TICK_GUARD");
  var promo = getPromo();
  var time = (promo && promo.autoBroadcastTime) || "16:00";
  Logger.log("Penanda siaran harian direset. Jadwal siaran: " + time + " WIB");
  return { ok: true, time: time };
}

function setupCleanupLegacyTriggers() {
  var removed = 0;
  var kept = 0;
  ScriptApp.getProjectTriggers().forEach(function (t) {
    var fn = t.getHandlerFunction ? t.getHandlerFunction() : "";
    if (fn === "autoBroadcastTick" || fn === "onOpen") {
      kept++;
      return;
    }
    ScriptApp.deleteTrigger(t);
    removed++;
  });
  Logger.log(
    "Removed triggers: " + removed +
      ", kept (autoBroadcastTick/onOpen): " + kept
  );
  return { removed: removed, kept: kept };
}

function cleanupExtraTriggersOnce_() {
  try {
    var props = PropertiesService.getScriptProperties();
    if (props.getProperty("TRIGGERS_CLEANED_V3") === "1") return;
    if (props.getProperty("SKIP_TRIGGER_CLEANUP") === "1") {
      props.setProperty("TRIGGERS_CLEANED_V3", "1");
      return;
    }
    if (props.getProperty("TRIGGER_RESETTING") === "1") return;
    var triggers = ScriptApp.getProjectTriggers();
    var keptTick = false;
    var removed = 0;
    triggers.forEach(function (t) {
      var fn = t.getHandlerFunction ? t.getHandlerFunction() : "";
      var type = t.getEventType ? String(t.getEventType()) : "";
      if (fn === "autoBroadcastTick") {
        if (keptTick) {
          ScriptApp.deleteTrigger(t);
          removed++;
        } else {
          keptTick = true;
        }
        return;
      }
      if (fn === "onOpen") return;
      if (fn) {
        ScriptApp.deleteTrigger(t);
        removed++;
        return;
      }
      if (!fn && type && type.indexOf("CLOCK") !== -1) {
        ScriptApp.deleteTrigger(t);
        removed++;
      }
    });
    props.setProperty("TRIGGERS_CLEANED_V3", "1");
    Logger.log(
      "cleanupExtraTriggersOnce_ removed=" + removed +
        " keptTick=" + keptTick
    );
  } catch (e) {
    Logger.log("cleanupExtraTriggersOnce_ error: " + e);
  }
}

function installDailyTickTrigger_(timeText) {
  var t = normalizeHhmm_(timeText || "16:00") || normalizeHhmm_("16:00");
  var zone = Session.getScriptTimeZone ? Session.getScriptTimeZone() : "Asia/Jakarta";
  var local = triggerMinutesInZone_(t.text, zone);
  var props = PropertiesService.getScriptProperties();
  props.setProperty("TRIGGER_RESETTING", "1");
  try {
    ScriptApp.getProjectTriggers().forEach(function (tr) {
      var fn = tr.getHandlerFunction ? tr.getHandlerFunction() : "";
      var type = String(tr.getEventType ? tr.getEventType() : "");
      if (fn === "autoBroadcastTick" || (!fn && type.indexOf("CLOCK") !== -1)) {
        ScriptApp.deleteTrigger(tr);
      }
    });
    ScriptApp.newTrigger("autoBroadcastTick")
      .timeBased()
      .atHour(local.hour)
      .nearMinute(local.minute)
      .everyDays(1)
      .inTimezone(zone)
      .create();
    props.setProperty("AUTO_BROADCAST_SCHEDULE", t.text);
    props.setProperty("AUTO_BROADCAST_SCHEDULE_ZONE", zone);
    props.setProperty("AUTO_BROADCAST_SCHEDULE_LOCAL", local.text);
    props.setProperty("AUTO_BROADCAST_SCHEDULE_SIG", triggerScheduleSignature_(t.text));
    props.deleteProperty("AUTO_BROADCAST_TICK_GUARD");
  } finally {
    props.deleteProperty("TRIGGER_RESETTING");
  }
  return getAutoBroadcastTickTriggers_().length;
}

function ensureDailyTriggerTime_(timeText) {
  var t = normalizeHhmm_(timeText || "16:00");
  if (!t) return false;
  var props = PropertiesService.getScriptProperties();
  var ticks = getAutoBroadcastTickTriggers_();
  if (ticks.length === 1 && props.getProperty("AUTO_BROADCAST_SCHEDULE_SIG") === triggerScheduleSignature_(t.text)) {
    return false;
  }
  installDailyTickTrigger_(t.text);
  Logger.log("Trigger harian dipindah ke " + t.text + " WIB");
  return true;
}

function setupInstallAutoBroadcastTrigger() {
  var promo = getPromo();
  var time = (promo && promo.autoBroadcastTime) || "16:00";
  var count = installDailyTickTrigger_(time);
  Logger.log(
    "Trigger siaran harian dipasang: 1x sehari jam " + time +
      " WIB, total trigger=" + count
  );
  return { ok: true, installed: true, time: time, totalTriggers: count };
}

function setupStopAllTriggersExceptBroadcast() {
  var promo = getPromo();
  var time = (promo && promo.autoBroadcastTime) || "16:00";
  var count = installDailyTickTrigger_(time);
  Logger.log(
    "Semua trigger direset. Sekarang 1x sehari jam " + time +
      " WIB, total trigger=" + count
  );
  return { ok: true, time: time, totalTriggers: count };
}

function setupCheckTriggers() {
  var list = ScriptApp.getProjectTriggers().map(function (t) {
    return {
      handler: t.getHandlerFunction ? t.getHandlerFunction() : "",
      type: String(t.getEventType())
    };
  });
  Logger.log(JSON.stringify({ total: list.length, triggers: list }));
  return { total: list.length, triggers: list };
}

function setupRemoveAutoBroadcastTrigger() {
  var triggers = ScriptApp.getProjectTriggers();
  var removed = 0;
  triggers.forEach(function (t) {
    if (t.getHandlerFunction &&
        t.getHandlerFunction() === "autoBroadcastTick") {
      ScriptApp.deleteTrigger(t);
      removed++;
    }
  });
  Logger.log("Removed autoBroadcastTick triggers: " + removed);
  return removed;
}
