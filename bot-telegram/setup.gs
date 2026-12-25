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

function setupDiagnose() {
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
  out.triggers = ScriptApp.getProjectTriggers().map(function (t) {
    return { handler: t.getHandlerFunction(), type: String(t.getEventType()) };
  });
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
  // Hapus trigger time-based lama (penyebab bot aktif sendiri / spam).
  // KECUALI trigger autoBroadcastTick yang dipakai untuk siaran terjadwal.
  var triggers = ScriptApp.getProjectTriggers();
  var removed = 0;
  triggers.forEach(function (t) {
    var fn = t.getHandlerFunction ? t.getHandlerFunction() : "";
    var type = t.getEventType ? String(t.getEventType()) : "";
    if (fn === "autoBroadcastTick") return; // pertahankan trigger jadwal resmi
    if (fn && fn !== "onOpen") {
      ScriptApp.deleteTrigger(t);
      removed++;
    } else if (type && type.indexOf("CLOCK") !== -1) {
      ScriptApp.deleteTrigger(t);
      removed++;
    }
  });
  Logger.log("Removed triggers: " + removed);
  return removed;
}

function cleanupExtraTriggersOnce_() {
  // Self-heal sekali: buang trigger lama/duplikat yang membuat bot mengirim pesan sendiri.
  try {
    var props = PropertiesService.getScriptProperties();
    if (props.getProperty("TRIGGERS_CLEANED_V2") === "1") return;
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
      if (!fn && type && type.indexOf("CLOCK") !== -1) { ScriptApp.deleteTrigger(t); removed++; }
    });
    props.setProperty("TRIGGERS_CLEANED_V2", "1");
    Logger.log("cleanupExtraTriggersOnce_ removed=" + removed + " keptTick=" + keptTick);
  } catch (e) {
    Logger.log("cleanupExtraTriggersOnce_ error: " + e);
  }
}

function setupInstallAutoBroadcastTrigger() {
  // Pasang SATU trigger tiap 5 menit untuk cek jadwal auto-broadcast (WIB) dari DB.
  // Bersihkan trigger lama/duplikat agar bot tidak mengirim pesan berulang.
  var triggers = ScriptApp.getProjectTriggers();
  var removed = 0;
  triggers.forEach(function (t) {
    var fn = t.getHandlerFunction ? t.getHandlerFunction() : "";
    var type = t.getEventType ? String(t.getEventType()) : "";
    if (fn === "autoBroadcastTick") { ScriptApp.deleteTrigger(t); removed++; return; }
    if (fn && fn !== "onOpen") { ScriptApp.deleteTrigger(t); removed++; return; }
    if (!fn && type && type.indexOf("CLOCK") !== -1) { ScriptApp.deleteTrigger(t); removed++; }
  });
  ScriptApp.newTrigger("autoBroadcastTick").timeBased().everyMinutes(5).create();
  Logger.log("Auto-broadcast trigger installed (every 5 minutes). Removed old triggers: " + removed);
  return { ok: true, installed: true, removed: removed };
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
      .addItem("Pasang Auto Broadcast", "setupInstallAutoBroadcastTrigger")
      .addItem("Hapus Auto Broadcast", "setupRemoveAutoBroadcastTrigger")
      .addToUi();
  } catch (e) {
    // bukan container-bound spreadsheet; aman diabaikan
  }
}
