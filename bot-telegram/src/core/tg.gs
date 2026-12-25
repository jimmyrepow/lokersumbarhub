// Lapis Telegram API (Apps Script / UrlFetchApp)

var TG_LAST_RESULT = null;

function tgApi(method, payload) {
  var res = { ok: false, code: 0, desc: "", result: null };
  if (!CFG.TOKEN) {
    res.desc = "TELEGRAM_BOT_TOKEN belum diatur di Script Properties.";
    TG_LAST_RESULT = res;
    return res;
  }
  try {
    var http = UrlFetchApp.fetch("https://api.telegram.org/bot" + CFG.TOKEN + "/" + method, {
      method: "post",
      contentType: "application/json",
      payload: JSON.stringify(payload || {}),
      muteHttpExceptions: true,
      followRedirects: true
    });
    res.code = Number(http.getResponseCode()) || 0;
    var text = http.getContentText() || "";
    var data = null;
    try { data = text ? JSON.parse(text) : null; } catch (e) { data = null; }
    if (data && typeof data.ok === "boolean") {
      res.ok = !!data.ok;
      res.result = data.result;
      res.desc = data.ok ? "ok" : String(data.description || "Telegram error");
      if (!data.ok && data.parameters && data.parameters.retry_after) {
        res.retryAfter = Number(data.parameters.retry_after) || 0;
      }
    } else {
      res.desc = text ? text.substring(0, 300) : "respons kosong";
    }
  } catch (e) {
    res.desc = String(e && e.message ? e.message : e);
  }
  TG_LAST_RESULT = res;
  if (!res.ok) Logger.log("tgApi " + method + " gagal: " + res.desc);
  return res;
}

function tgCall(method, payload, attempt) {
  attempt = attempt || 0;
  var res = tgApi(method, payload);
  if (res.ok) return res;
  var retryable = res.code === 429 || res.code >= 500 || res.code === 0;
  if (retryable && attempt < 2) {
    var waitMs = res.retryAfter ? Math.min(res.retryAfter, 20) * 1000 : (attempt + 1) * 800;
    Utilities.sleep(waitMs);
    return tgCall(method, payload, attempt + 1);
  }
  return res;
}

function tgSendMessage(chatId, text, extra) {
  var payload = Object.assign({
    chat_id: chatId,
    text: String(text || ""),
    disable_web_page_preview: true
  }, extra || {});
  // Telegram limit 4096 chars
  if (payload.text.length > 3900) {
    var parts = splitText(payload.text, 3900);
    var last = null;
    for (var i = 0; i < parts.length; i++) {
      var p = Object.assign({}, payload, { text: parts[i] });
      if (i < parts.length - 1) delete p.reply_markup;
      last = tgCall("sendMessage", p);
    }
    return last;
  }
  return tgCall("sendMessage", payload);
}

function tgAnswerCallback(id, text) {
  return tgCall("answerCallbackQuery", { callback_query_id: id, text: text || "", show_alert: false });
}

function tgEditMessage(chatId, messageId, text, extra) {
  var payload = Object.assign({
    chat_id: chatId,
    message_id: messageId,
    text: String(text || ""),
    disable_web_page_preview: true
  }, extra || {});
  var res = tgCall("editMessageText", payload);
  if (res.ok) return res;
  var desc = String(res.desc || "").toLowerCase();
  // Jangan kirim pesan baru saat "not modified" / gagal edit agar tidak spam.
  if (desc.indexOf("message is not modified") !== -1) {
    return { ok: true, result: null, notModified: true };
  }
  return res;
}

function tgDeleteMessage(chatId, messageId) {
  return tgCall("deleteMessage", { chat_id: chatId, message_id: messageId });
}

function tgGetFile(fileId) {
  return tgCall("getFile", { file_id: fileId });
}

function tgGetChat(chatId) {
  return tgCall("getChat", { chat_id: chatId });
}

function tgGetChatMember(chatId, userId) {
  return tgCall("getChatMember", { chat_id: chatId, user_id: userId });
}

function tgGetMe() {
  return tgCall("getMe", {});
}

function splitText(text, limit) {
  var s = String(text || "");
  if (s.length <= limit) return [s];
  var out = [];
  var lines = s.split("\n");
  var cur = "";
  for (var i = 0; i < lines.length; i++) {
    var line = lines[i] + (i < lines.length - 1 ? "\n" : "");
    if (cur && (cur.length + line.length) > limit) {
      out.push(cur);
      cur = "";
    }
    if (line.length > limit) {
      var rest = line;
      while (rest.length > limit) {
        out.push(rest.substring(0, limit));
        rest = rest.substring(limit);
      }
      cur = rest;
    } else {
      cur += line;
    }
  }
  if (cur) out.push(cur);
  return out.length ? out : [s.substring(0, limit)];
}