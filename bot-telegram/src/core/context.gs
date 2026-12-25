// Context, pengiriman pesan, dan state sementara (CacheService).

function makeContext(chat, from, explicitThreadId) {
  var threadId = explicitThreadId || (chat && chat.message_thread_id) || null;
  var chatId = String((chat && chat.id) || "");
  var numericThread = threadId && Number(threadId) > 0 ? Number(threadId) : null;
  return {
    chatId: chatId,
    threadId: numericThread,
    isTopic: !!((chat && chat.is_topic_message) || numericThread),
    chat: chat || {},
    from: from || {},
    key: chatId + ":" + (numericThread || 0)
  };
}

function send(ctx, text, extra) {
  var e = Object.assign({ disable_web_page_preview: true }, extra || {});
  if (ctx.threadId) e.message_thread_id = ctx.threadId;
  return tgSendMessage(ctx.chatId, String(text || ""), e);
}

function showScreen(ctx, messageId, text, keyboard) {
  var extra = { reply_markup: keyboard };
  if (messageId) {
    var res = tgEditMessage(ctx.chatId, messageId, text, extra);
    if (res && res.ok) return res;
  }
  return send(ctx, text, { reply_markup: keyboard });
}

function randomId(prefix) {
  return prefix + "_" + Utilities.getUuid().replace(/-/g, "").slice(0, 16);
}

function normalizeScope(value) {
  var v = String(value || "all").trim().toLowerCase();
  if (!v) return "all";
  if (v === "semua" || v === "all") return "all";
  if (v === "private" || v === "dm" || v === "privat") return "private";
  if (v === "group" || v === "groups" || v === "grup") return "groups";
  if (v === "topic" || v === "topics" || v === "topik" ||
      v === "group_topic" || v === "group_topics") {
    return "topics";
  }
  if (v === "chat") return "chat";
  return v;
}

function scopeKey(chatId, threadId) {
  return String(chatId) + ":" + (threadId || 0);
}

// ---- State (pending actions) ----
function stateCache() {
  return CacheService.getScriptCache();
}

function setPendingAction(key, obj) {
  stateCache().put("pa:" + key, JSON.stringify(obj), 60 * 30);
}

function getPendingAction(key) {
  var raw = stateCache().get("pa:" + key);
  if (!raw) return null;
  try {
    return JSON.parse(raw);
  } catch (e) {
    return null;
  }
}

function clearPendingAction(key) {
  stateCache().remove("pa:" + key);
}

function setPendingReview(chatId, reviewId) {
  stateCache().put("pr:" + String(chatId), String(reviewId), 60 * 60 * 6);
}

function getPendingReview(chatId) {
  return stateCache().get("pr:" + String(chatId));
}

function clearPendingReview(chatId) {
  stateCache().remove("pr:" + String(chatId));
}
