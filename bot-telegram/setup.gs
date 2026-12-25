// Setup / diagnosa (jalankan manual dari Apps Script editor)

function setupSetWebhook() {
  var missing = cfgMissing();
  if (missing.length) throw new Error("Config belum lengkap: " + missing.join(", "));
  var webAppUrl = getWebAppUrl_();
  if (!webAppUrl) {
    throw new Error("URL Web App (/exec) tidak ditemukan. Deploy sebagai Web app (Execute as: Me, Who has access: Anyone) lalu jalankan setupSetWebhook() lagi.");
  }
  if (!/^https:\/\/script\.google\.com\/macros\/s\/[A-Za-z0-9_-]+\/exec(?:[?#]|$)/.test(webAppUrl)) {
    throw new Error("URL webhook harus URL deployment /exec yang publik, bukan /dev: " + webAppUrl);
  }
  var url = webAppUrl;
  if (CFG.WEBHOOK_SECRET) {
    url += (url.indexOf("?") === -1 ? "?" : "&") + "secret=" + encodeURIComponent(CFG.WEBHOOK_SECRET);
  }
  var res = tgCall("setWebhook", {
    url: url,
    allowed_updates: ["message", "edited_message", "channel_post", "callback_query", "my_chat_member"],
    drop_pending_updates: true
  });
  Logger.log("setWebhook: " + JSON.stringify(res));
  if (!res.ok) throw new Error("Gagal setWebhook: " + res.desc);
  var info = setupWebhookInfo();
  var actual = (info && info.ok && info.result && info.result.url) ? String(info.result.url) : "";
  if (actual !== url) {
    throw new Error("Webhook tidak sesuai setelah setWebhook. Aktual: " + actual);
  }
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
  // Pakai kalau siaran hari ini sudah terkirim padahal seharusnya belum.
  // Hanya menghapus penanda tanggal; tidak mengubah jam siaran.
  var props = PropertiesService.getScriptProperties();
  props.deleteProperty("AUTO_BROADCAST_LAST_DATE");
  props.deleteProperty("AUTO_BROADCAST_TICK_GUARD"); // properti lama, tidak dipakai lagi
  var promo = getPromo();
  Logger.log("Penanda siaran harian direset. Jadwal siaran: " + ((promo && promo.autoBroadcastTime) || "12:00") + " WIB");
  return { ok: true, time: (promo && promo.autoBroadcastTime) || "12:00" };
}

function setupDiagnose() {
  // Cek cepat: jumlah trigger dan isinya. Kalau ada lebih dari 1 trigger
  // atau ada trigger lain selain autoBroadcastTick, bot bisa kirim pesan sendiri.
  var trig = (typeof ScriptApp !== "undefined" && ScriptApp.getProjectTriggers)
    ? ScriptApp.getProjectTriggers().map(function (t) {
        return { handler: t.getHandlerFunction ? t.getHandlerFunction() : "", type: String(t.getEventType()) };
      })
    : [];
  var tickCount = trig.filter(function (t) { return t.handler === "autoBroadcastTick"; }).length;
  var suspicious = trig.filter(function (t) { return t.handler !== "autoBroadcastTick"; });
  var out = {
    missingConfig: cfgMissing(),
    profile: CFG.PROFILE,
    brand: CFG.BRAND,
    webAppUrl: getWebAppUrl_(),
    scriptId: ScriptApp.getScriptId(),
    hasToken: !!CFG.TOKEN,
    hasSupabase: !!(CFG.SUPABASE_URL && CFG.SUPABASE_KEY),
    profileError: CFG.PROFILE_ERROR || null
  };
  if (out.missingConfig.length) {
    Logger.log(JSON.stringify(out, null, 2));
    return out;
  }
  out.getMe = setupBotInfo();
  out.webhookInfo = setupWebhookInfo();
  var promo = getPromo();
  out.promoOk = !!promo;
  var admins = getAdminChatIds();
  out.adminCount = admins.length;
  out.admins = admins;
  out.triggers = trig;
  out.triggersTotal = trig.length;
  out.autoBroadcastTriggerCount = tickCount;
  out.suspiciousTriggers = suspicious;
  var tinyProps = (typeof PropertiesService !== "undefined") ? PropertiesService.getScriptProperties() : null;
  var today = "";
  try { today = Utilities.formatDate(new Date(), "Asia/Jakarta", "yyyy-MM-dd"); } catch (e) {}
  out.triggerSchedule = tinyProps ? tinyProps.getProperty("AUTO_BROADCAST_SCHEDULE") : null;
  out.autoBroadcastLastDateProps = tinyProps ? tinyProps.getProperty("AUTO_BROADCAST_LAST_DATE") : null;
  out.autoBroadcast = {
    enabled: !!promo.autoBroadcastEnabled,
    time: promo.autoBroadcastTime || '12:00',
    lastDate: promo.autoBroadcastLastDate || null,
    sentToday: !!(today && (String(promo.autoBroadcastLastDate || "") === today || String((tinyProps && tinyProps.getProperty("AUTO_BROADCAST_LAST_DATE")) || "") === today)),
    triggerMatchesDb: !!tinyProps && tinyProps.getProperty("AUTO_BROADCAST_SCHEDULE") === (promo.autoBroadcastTime || '12:00')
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
  var props = PropertiesService.getScriptProperties();
  var prop = String(props.getProperty("WEBAPP_URL") || "").trim();
  if (prop && /\/exec(?:[?#]|$)/.test(prop)) return prop;
  // URL /dev hanya bisa dibuka pemilik (Telegram dapat 401 Unauthorized).
  // Abaikan /dev dan pakai URL deployment aktif dari Apps Script.
  try {
    var url = String(ScriptApp.getService().getUrl() || "").trim();
    if (url && /\/exec(?:[?#]|$)/.test(url)) {
      try { props.setProperty("WEBAPP_URL", url); } catch (eSet) {}
      return url;
    }
    if (url) return url;
  } catch (e) {}
  return prop;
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
    if (props.getProperty("TRIGGERS_CLEANED_V3") === "1") return;
    // Aman: jangan pernah menghapus semua trigger di saat yang sama dengan
    // install ulang, dan jangan ubah guard siaran harian.
    if (props.getProperty("SKIP_TRIGGER_CLEANUP") === "1") { props.setProperty("TRIGGERS_CLEANED_V3", "1"); return; }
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
      if (fn === "onOpen") { return; } // menu spreadsheet, bukan pengirim pesan
      if (fn) { ScriptApp.deleteTrigger(t); removed++; return; }
      if (!fn && type && type.indexOf("CLOCK") !== -1) { ScriptApp.deleteTrigger(t); removed++; }
    });
    props.setProperty("TRIGGERS_CLEANED_V3", "1");
    Logger.log("cleanupExtraTriggersOnce_ removed=" + removed + " keptTick=" + keptTick);
  } catch (e) {
    Logger.log("cleanupExtraTriggersOnce_ error: " + e);
  }
}

function installDailyTickTrigger_(timeText) {
  // Pasang SATU trigger harian pada jam siaran (WIB) dari database.
  // Trigger lama dihapus dulu supaya tidak pernah ada trigger dobel.
  var t = normalizeHhmm_(timeText || "12:00") || normalizeHhmm_("12:00");
  var hour = Math.floor(t.minutes / 60);
  var minute = t.minutes % 60;
  var props = PropertiesService.getScriptProperties();
  props.setProperty("TRIGGER_RESETTING", "1"); // cegah cleanup self-heal saat reset
  try {
    ScriptApp.getProjectTriggers().forEach(function (tr) {
      ScriptApp.deleteTrigger(tr);
    });
    ScriptApp.newTrigger("autoBroadcastTick").timeBased().atHour(hour).nearMinute(minute).create();
    props.setProperty("AUTO_BROADCAST_SCHEDULE", t.text);
    props.deleteProperty("AUTO_BROADCAST_TICK_GUARD"); // guard lama, tidak dipakai lagi
  } finally {
    props.deleteProperty("TRIGGER_RESETTING");
  }
  return ScriptApp.getProjectTriggers().length;
}

function ensureDailyTriggerTime_(timeText) {
  // Dipanggil tiap tick: kalau jam di database beda dengan jam trigger,
  // pindahkan trigger ke jam baru. Tidak ada perubahan bila sudah sama.
  var t = normalizeHhmm_(timeText || "12:00");
  if (!t) return false;
  var props = PropertiesService.getScriptProperties();
  if (props.getProperty("AUTO_BROADCAST_SCHEDULE") === t.text) return false;
  installDailyTickTrigger_(t.text);
  Logger.log("Trigger harian dipindah ke " + t.text + " WIB");
  return true;
}

function setupInstallAutoBroadcastTrigger() {
  // Pasang SATU trigger harian pada jam siaran di database (BotPromo).
  var promo = getPromo();
  var time = (promo && promo.autoBroadcastTime) || "12:00";
  var count = installDailyTickTrigger_(time);
  Logger.log("Trigger siaran harian dipasang: 1x sehari jam " + time + " WIB, total trigger=" + count);
  return { ok: true, installed: true, time: time, totalTriggers: count };
}

function setupStopAllTriggersExceptBroadcast() {
  // Reset: hapus SEMUA trigger (termasuk duplikat), lalu pasang ulang
  // SATU trigger harian pada jam siaran di database.
  var promo = getPromo();
  var time = (promo && promo.autoBroadcastTime) || "12:00";
  var count = installDailyTickTrigger_(time);
  Logger.log("Semua trigger direset. Sekarang 1x sehari jam " + time + " WIB, total trigger=" + count);
  return { ok: true, time: time, totalTriggers: count };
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
      .addItem("Pasang Siaran Harian (jam dari DB)", "setupInstallAutoBroadcastTrigger")
      .addItem("Reset Semua Trigger (siaran harian)", "setupStopAllTriggersExceptBroadcast")
      .addItem("Reset Penanda Siaran Hari Ini", "setupResetTickGuard")
      .addItem("Hapus Auto Broadcast", "setupRemoveAutoBroadcastTrigger")
      .addToUi();
  } catch (e) {
    // bukan container-bound spreadsheet; aman diabaikan
  }
}
