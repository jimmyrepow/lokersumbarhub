// Entry point webhook Apps Script: doGet / doPost / dedupe update Telegram.

function doGet() {
  var missing = cfgMissing();
  var brandSuffix = CFG.BRAND ? " (" + CFG.BRAND + ")" : "";
  var out = {
    ok: missing.length === 0,
    name: "SUMBARHUB Telegram Bot" + brandSuffix,
    mode: "apps-script-webhook",
    profile: CFG.PROFILE,
    siteUrl: CFG.SITE_URL,
    hasWebhookSecret: !!CFG.WEBHOOK_SECRET,
    error: missing.length ? missing.join("; ") : null
  };
  return jsonOut(out);
}

function isValidSecret(e) {
  if (!CFG.WEBHOOK_SECRET) return true;
  var got = (e && e.parameter && e.parameter.secret)
    ? String(e.parameter.secret)
    : "";
  return got === CFG.WEBHOOK_SECRET;
}

function seenUpdate_(key, ttlSec) {
  try {
    if (!key) return false;
    var cache = CacheService.getScriptCache();
    var k = "seen:" + String(key).slice(0, 200);
    if (cache.get(k)) return true;
    cache.put(k, "1", ttlSec || 120);
    return false;
  } catch (e) {
    return false;
  }
}

function isDuplicateUpdate_(update) {
  if (update && update.update_id !== undefined && update.update_id !== null) {
    if (seenUpdate_("upd:" + update.update_id, 21600)) return true;
  }
  if (update && update.callback_query && update.callback_query.id) {
    if (seenUpdate_("cq:" + update.callback_query.id, 21600)) return true;
  }
  var msg = update && (update.message || update.edited_message || update.channel_post);
  if (msg && msg.chat && msg.message_id) {
    var fp = "msg:" + msg.chat.id + ":" + msg.message_id + ":" +
      String(msg.date || "");
    if (seenUpdate_(fp, 10)) return true;
    seenUpdate_(fp, 21600);
  }
  return false;
}

function doPost(e) {
  try {
    if (!e || !e.postData || !e.postData.contents) {
      return jsonOut({ ok: true, message: "empty" });
    }
    if (!isValidSecret(e)) {
      return jsonOut({ ok: false, error: "forbidden" });
    }
    var missing = cfgMissing();
    if (missing.length) {
      Logger.log("Bot config unavailable: " + missing.join("; "));
      return jsonOut({
        ok: false,
        error: "bot_configuration_unavailable",
        details: missing
      });
    }
    var body;
    try {
      body = JSON.parse(e.postData.contents);
    } catch (parseErr) {
      return jsonOut({ ok: false, error: "invalid_json" });
    }
    if (body && body.action === "sync_schedule") {
      var syncMissing = cfgMissing();
      if (syncMissing.length) {
        return jsonOut({ ok: false, error: "bot_configuration_unavailable", details: syncMissing });
      }
      var syncPromo = getPromo();
      var moved = ensureDailyTriggerTime_(syncPromo.autoBroadcastTime || "16:00");
      return jsonOut({
        ok: true,
        action: "sync_schedule",
        moved: moved,
        time: syncPromo.autoBroadcastTime,
        enabled: !!syncPromo.autoBroadcastEnabled
      });
    }
    cleanupExtraTriggersOnce_();
    if (isDuplicateUpdate_(body)) {
      return jsonOut({ ok: true, duplicate: true });
    }
    handleUpdate(body);
    return jsonOut({ ok: true });
  } catch (err) {
    Logger.log("doPost error: " + err + "\n" + (err && err.stack));
    // Tetap 200 agar Telegram tidak retry terus-menerus.
    return jsonOut({
      ok: true,
      error: String(err && err.message ? err.message : err)
    });
  }
}

function jsonOut(obj) {
  // HtmlService mengembalikan HTTP 200 langsung. ContentService memicu 302
  // ke googleusercontent.com dan ditolak oleh webhook Telegram.
  return HtmlService.createHtmlOutput(JSON.stringify(obj));
}
