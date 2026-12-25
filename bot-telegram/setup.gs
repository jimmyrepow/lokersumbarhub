// Setup / diagnosa (jalankan manual dari Apps Script editor)

function setupSetWebhook() {
  var missing = cfgMissing();
  if (missing.length) throw new Error("Config belum lengkap: " + missing.join(", "));
  var webAppUrl = getWebAppUrl_();
  if (!webAppUrl) throw new Error("Isi Script Property WEBAPP_URL dengan URL Web App deployment (/exec).");
  var url = webAppUrl;
  if (CFG.WEBHOOK_SECRET) {
    url += (url.indexOf("?") === -1 ? "?" : "&") + "secret=" + encodeURIComponent(CFG.WEBHOOK_SECRET);
  }
  var res = tgCall("setWebhook", {
    url: url,
    allowed_updates: ["message", "edited_message", "channel_post", "callback_query", "my_chat_member"],
    drop_pending_updates: false
  });
  Logger.log(JSON.stringify(res));
  return res;
}

function setupDeleteWebhook() {
  var res = tgCall("deleteWebhook", { drop_pending_updates: false });
  Logger.log(JSON.stringify(res));
  return res;
}

function setupWebhookInfo() {
  var res = tgCall("getWebhookInfo", {});
  Logger.log(JSON.stringify(res, null, 2));
  return res;
}

function setupBotInfo() {
  var res = tgCall("getMe", {});
  Logger.log(JSON.stringify(res, null, 2));
  return res;
}

function setupResetTickGuard() {
  // Pakai kalau siaran harian sudah terkirim padahal seharusnya belum
  // (mis. trigger selesai di tengah malam atau aplikasi restart).
  var props = PropertiesService.getScriptProperties();
  props.deleteProperty("AUTO_BROADCAST_LAST_DATE");
  props.deleteProperty("AUTO_BROADCAST_TICK_GUARD");
  Logger.log("Tick guard direset. Jadwal siaran: " + (getPromo() && getPromo().autoBroadcastTime));
  return { ok: true };
}

function setupDiagnose() {
  // Cek cepat: jumlah trigger dan isinya. Kalau ada lebih dari 1 trigger
  // atau ada trigger lain selain autoBroadcastTick, bot bisa kirim pesan sendiri.
  var trig = (typeof ScriptApp !== "undefined" && ScriptApp.getProjectTriggers)
    ? ScriptApp.getProjectTriggers().map(function (t) {
        return { handler: t.getHandlerFunction ? t.getHandlerFunction() : "", type: String(t.getEventType()) };
      })
    : [];
  var suspicious = trig.filter(function (t) { return t.handler !== "autoBroadcastTick" || trig.filter(function (x) { return x.handler === "autoBroadcastTick"; }).length > 1; });
  var out = {
    missingConfig: cfgMissing(),
    profile: CFG.PROFILE,
    brand: CFG.BRAND,
    webAppUrl: getWebAppUrl_(),
    scriptId: ScriptApp.getScriptId(),
    hasToken: !!CFG.TOKEN,
    hasSupabase: !!(CFG.SUPABASE_URL && CFG.SUPABASE_KEY)
  };
  out.getMe = setupBotInfo();
  out.webhookInfo = setupWebhookInfo();
  var promo = getPromo();
  out.promoOk = !!promo;
  var admins = getAdminChatIds();
  out.adminCount = admins.length;
  out.admins = admins;
  out.triggers = trig;
  out.triggersTotal = trig.length;
  out.suspiciousTriggers = suspicious;
  out.tickGuardActive = (typeof PropertiesService !== "undefined") ? (String(PropertiesService.getScriptProperties().getProperty("AUTO_BROADCAST_TICK_GUARD") || "") !== "1") : true;
  out.autoBroadcastLastDateProps = (typeof PropertiesService !== "undefined") ? PropertiesService.getScriptProperties().getProperty("AUTO_BROADCAST_LAST_DATE") : null;
  out.autoBroadcast = {
    enabled: !!promo.autoBroadcastEnabled,
    time: promo.autoBroadcastTime || '12:00',
    lastDate: promo.autoBroadcastLastDate || null
  };
  Logger.log(JSON.stringify(out, null, 2));
  return out;
}

function setupSyncEnvAdmins() {
  syncEnvAdmins();
  Logger.log("Admin DB (sumber utama). Effective admins: " + JSON.stringify(getAdminChatIds()));
}

function setupTestSendStart() {
  var admins = getAdminChatIds();
  if (!admins.length) throw new Error("Tidak ada admin chat ID.");
  var promo = getPromo();
  admins.forEach(function (chatId) {
    tgSendMessage(chatId, "✅ Test bot " + CFG.BRAND + " (Apps Script).\nProfil: " + CFG.PROFILE + "\nScript ID: " + ScriptApp.getScriptId(), { reply_markup: menuKeyboard() });
  });
}

function getWebAppUrl_() {
  var prop = PropertiesService.getScriptProperties().getProperty("WEBAPP_URL");
  if (prop) return String(prop).trim();
  try {
    var url = ScriptApp.getService().getUrl();
    return url ? String(url).trim() : "";
  } catch (e) {
    return "";
  }
}

function setupCleanupLegacyTriggers() {
  // Hapus trigger yang membuat bot kirim pesan sendiri (misal tiap menit).
  // Tujuan: berhenti spam menu. autoBroadcastTick & onOpen dipertahankan.
  var removed = 0;
  var kept = 0;
  ScriptApp.getProjectTriggers().forEach(function (t) {
    var fn = t.getHandlerFunction ? t.getHandlerFunction() : "";
    if (fn === "autoBroadcastTick") { kept++; return; }
    if (fn === "onOpen") { kept++; return; } // menu spreadsheet bukan penyebab spam
    ScriptApp.deleteTrigger(t);
    removed++;
  });
  Logger.log("Removed triggers: " + removed + ", kept (autoBroadcastTick/onOpen): " + kept);
  return { removed: removed, kept: kept };
}

function cleanupExtraTriggersOnce_() {
  // Self-heal sekali: buang trigger lama/duplikat yang membuat bot mengirim pesan sendiri.
  try {
    var props = PropertiesService.getScriptProperties();
    if (props.getProperty("TRIGGERS_CLEANED_V2") === "1") return;
    // Aman: jangan pernah menghapus semua trigger di saat yang sama dengan
    // install ulang, dan jangan ubah guard siaran harian.
    if (props.getProperty("SKIP_TRIGGER_CLEANUP") === "1") { props.setProperty("TRIGGERS_CLEANED_V2", "1"); return; }
    if (props.getProperty("TRIGGER_RESETTING") === "1") return; // sedang direset
    var triggers = ScriptApp.getProjectTriggers();
    var keptTick = false;
    var removed = 0;
    triggers.forEach(function (t) {
      var fn = t.getHandlerFunction ? t.getHandlerFunction() : "";
      var type = t.getEventType ? String(t.getEventType()) : "";
      if (fn === "autoBroadcastTick") {
        if (keptTick) { ScriptApp.deleteTrigger(t); removed++; }
        else { keptTick = true; }
        return;
      }
      if (fn && fn !== "onOpen") { ScriptApp.deleteTrigger(t); removed++; return; }
      if (fn === "onOpen") { keptTick = true; return; }
      if (!fn && type && type.indexOf("CLOCK") !== -1) { ScriptApp.deleteTrigger(t); removed++; }
    });
    props.setProperty("TRIGGERS_CLEANED_V2", "1");
    Logger.log("cleanupExtraTriggersOnce_ removed=" + removed + " keptTick=" + keptTick);
  } catch (e) {
    Logger.log("cleanupExtraTriggersOnce_ error: " + e);
  }
}

function installSingleTickTrigger_() {
  // Tandai sedang reset agar cleanup self-heal tidak memanggil hapus di tengah.
  PropertiesService.getScriptProperties().setProperty("TRIGGER_RESETTING", "1");
  try {
  // Hapus SEMUA trigger (termasuk duplikat autoBroadcastTick), lalu pasang
  // HANYA satu trigger tiap 5 menit. Result: paling banyak 1 cek per 5 menit,
  // dan siaran tetap cek jadwal harian lewat guard di autoBroadcastTick.
  ScriptApp.getProjectTriggers().forEach(function (t) {
    ScriptApp.deleteTrigger(t);
  });
  ScriptApp.newTrigger("autoBroadcastTick").timeBased().everyMinutes(5).create();
  PropertiesService.getScriptProperties().deleteProperty("TRIGGER_RESETTING");
  return ScriptApp.getProjectTriggers().length;
  } catch (e) {
    PropertiesService.getScriptProperties().deleteProperty("TRIGGER_RESETTING");
    throw e;
  }
}

function setupInstallAutoBroadcastTrigger() {
  // Pasang SATU trigger tiap 5 menit untuk cek jadwal auto-broadcast (WIB) dari DB.
  // Nama fungsi & interval disamakan supaya tidak ada trigger duplikat yang
  // bisa membuat bot mengirim pesan berulang.
  var count = installSingleTickTrigger_();
  Logger.log("Auto-broadcast trigger installed: 1 tick every 5 min, total triggers=" + count);
  return { ok: true, installed: true, totalTriggers: count };
}

function setupStopAllTriggersExceptBroadcast() {
  // Hapus SEMUA trigger (termasuk duplikat autoBroadcastTick), lalu pasang
  // HANYA satu trigger tiap 5 menit. Aman dipakai kapan saja untuk "reset".
  var count = installSingleTickTrigger_();
  Logger.log("Reset semua trigger, total=" + count);
  return { ok: true, totalTriggers: count };
}

function setupCheckTriggers() {
  var list = ScriptApp.getProjectTriggers().map(function (t) {
    return { handler: t.getHandlerFunction ? t.getHandlerFunction() : "", type: String(t.getEventType()) };
  });
  Logger.log(JSON.stringify({ total: list.length, triggers: list }));
  return { total: list.length, triggers: list };
}

function setupRemoveAutoBroadcastTrigger() {
  var triggers = ScriptApp.getProjectTriggers();
  var removed = 0;
  triggers.forEach(function (t) {
    if (t.getHandlerFunction && t.getHandlerFunction() === "autoBroadcastTick") {
      ScriptApp.deleteTrigger(t);
      removed++;
    }
  });
  Logger.log("Removed autoBroadcastTick triggers: " + removed);
  return removed;
}

function setupInstallMenu() {
  // no-op placeholder (Apps Script custom menu not needed for webapp)
}

function onOpen() {
  try {
    SpreadsheetApp.getUi().createMenu(CFG.SHORT_BRAND + " Bot")
      .addItem("Diagnosa", "setupDiagnose")
      .addItem("Set Webhook", "setupSetWebhook")
      .addItem("Webhook Info", "setupWebhookInfo")
      .addItem("Sync Admin .env/props", "setupSyncEnvAdmins")
      .addItem("Pasang Auto Broadcast (5 menit)", "setupInstallAutoBroadcastTrigger")
      .addItem("Reset Semua Trigger (pasang ulang 5 menit)", "setupStopAllTriggersExceptBroadcast")
      .addItem("Reset Guard Siaran Harian", "setupResetTickGuard")
      .addItem("Hapus Auto Broadcast", "setupRemoveAutoBroadcastTrigger")
      .addToUi();
  } catch (e) {
    // bukan container-bound spreadsheet; aman diabaikan
  }
}
