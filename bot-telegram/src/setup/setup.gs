// Setup, webhook, dan diagnosa (jalankan manual dari Apps Script editor).

function setupSetWebhook() {
  var missing = cfgMissing();
  if (missing.length) {
    throw new Error("Config belum lengkap: " + missing.join(", "));
  }
  var webAppUrl = getWebAppUrl_();
  if (!webAppUrl) {
    throw new Error(
      "URL Web App (/exec) tidak ditemukan. Deploy sebagai Web app " +
        "(Execute as: Me, Who has access: Anyone) lalu jalankan " +
        "setupSetWebhook() lagi."
    );
  }
  var execPattern =
    /^https:\/\/script\.google\.com\/macros\/s\/[A-Za-z0-9_-]+\/exec(?:[?#]|$)/;
  if (!execPattern.test(webAppUrl)) {
    throw new Error(
      "URL webhook harus URL deployment /exec yang publik, bukan /dev: " +
        webAppUrl
    );
  }
  var url = webAppUrl;
  if (CFG.WEBHOOK_SECRET) {
    var joiner = url.indexOf("?") === -1 ? "?" : "&";
    url += joiner + "secret=" + encodeURIComponent(CFG.WEBHOOK_SECRET);
  }
  var res = tgCall("setWebhook", {
    url: url,
    allowed_updates: [
      "message",
      "edited_message",
      "channel_post",
      "callback_query",
      "my_chat_member"
    ],
    drop_pending_updates: true
  });
  Logger.log("setWebhook: " + JSON.stringify(res));
  if (!res.ok) throw new Error("Gagal setWebhook: " + res.desc);
  var info = setupWebhookInfo();
  var actual = (info && info.ok && info.result && info.result.url)
    ? String(info.result.url)
    : "";
  if (actual !== url) {
    throw new Error(
      "Webhook tidak sesuai setelah setWebhook. Aktual: " + actual
    );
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

function setupDiagnose() {
  var trig = (typeof ScriptApp !== "undefined" && ScriptApp.getProjectTriggers)
    ? ScriptApp.getProjectTriggers().map(function (t) {
        return {
          handler: t.getHandlerFunction ? t.getHandlerFunction() : "",
          type: String(t.getEventType())
        };
      })
    : [];
  var tickCount = trig.filter(function (t) {
    return t.handler === "autoBroadcastTick";
  }).length;
  var suspicious = trig.filter(function (t) {
    return t.handler !== "autoBroadcastTick" && t.handler !== "onOpen";
  });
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
  var scriptProps = PropertiesService.getScriptProperties();
  var today = "";
  try {
    today = Utilities.formatDate(new Date(), "Asia/Jakarta", "yyyy-MM-dd");
  } catch (e) {}
  var propLastDate = scriptProps.getProperty("AUTO_BROADCAST_LAST_DATE");
  var schedule = scriptProps.getProperty("AUTO_BROADCAST_SCHEDULE");
  var autoTime = promo.autoBroadcastTime || "16:00";
  out.triggerSchedule = schedule;
  out.triggerScheduleSignature = scriptProps.getProperty("AUTO_BROADCAST_SCHEDULE_SIG");
  out.autoBroadcastLastDateProps = propLastDate;
  out.autoBroadcast = {
    enabled: !!promo.autoBroadcastEnabled,
    time: autoTime,
    lastDate: promo.autoBroadcastLastDate || null,
    sentToday: !!(today && (
      String(promo.autoBroadcastLastDate || "") === today ||
      String(propLastDate || "") === today
    )),
    triggerMatchesDb: tickCount === 1 &&
      out.triggerScheduleSignature === triggerScheduleSignature_(autoTime)
  };
  Logger.log(JSON.stringify(out, null, 2));
  return out;
}

function setupSyncEnvAdmins() {
  syncEnvAdmins();
  Logger.log(
    "Admin DB (sumber utama). Effective admins: " +
      JSON.stringify(getAdminChatIds())
  );
}

function setupTestSendStart() {
  var admins = getAdminChatIds();
  if (!admins.length) throw new Error("Tidak ada admin chat ID.");
  getPromo();
  admins.forEach(function (chatId) {
    tgSendMessage(
      chatId,
      "✅ Test bot " + CFG.BRAND + " (Apps Script).\nProfil: " +
        CFG.PROFILE + "\nScript ID: " + ScriptApp.getScriptId(),
      { reply_markup: menuKeyboard() }
    );
  });
}

function setupInstallMenu() {
  // Placeholder; menu spreadsheet tidak diperlukan untuk webhook.
}

function getWebAppUrl_() {
  var props = PropertiesService.getScriptProperties();
  var prop = String(props.getProperty("WEBAPP_URL") || "").trim();
  if (prop && /\/exec(?:[?#]|$)/.test(prop)) return prop;
  // URL /dev hanya bisa dibuka pemilik (Telegram dapat 401 Unauthorized).
  try {
    var url = String(ScriptApp.getService().getUrl() || "").trim();
    if (url && /\/exec(?:[?#]|$)/.test(url)) {
      try {
        props.setProperty("WEBAPP_URL", url);
      } catch (eSet) {}
      return url;
    }
    if (url) return url;
  } catch (e) {}
  return prop;
}

function onOpen() {
  try {
    SpreadsheetApp.getUi().createMenu(CFG.SHORT_BRAND + " Bot")
      .addItem("Diagnosa", "setupDiagnose")
      .addItem("Set Webhook", "setupSetWebhook")
      .addItem("Webhook Info", "setupWebhookInfo")
      .addItem("Sync Admin .env/props", "setupSyncEnvAdmins")
      .addItem(
        "Pasang Siaran Harian (jam dari DB)",
        "setupInstallAutoBroadcastTrigger"
      )
      .addItem(
        "Reset Semua Trigger (siaran harian)",
        "setupStopAllTriggersExceptBroadcast"
      )
      .addItem("Reset Penanda Siaran Hari Ini", "setupResetTickGuard")
      .addItem("Hapus Auto Broadcast", "setupRemoveAutoBroadcastTrigger")
      .addToUi();
  } catch (e) {
    // Bukan container-bound spreadsheet; aman diabaikan.
  }
}
