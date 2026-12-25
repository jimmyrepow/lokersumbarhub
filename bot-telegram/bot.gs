// Bot Telegram SUMBARHUB - Apps Script (webhook)
// Menyimpan data di Supabase (tabel yang sama dengan web/admin).

function nowIso() {
  return new Date().toISOString();
}

function escapeHtml(text) {
  return String(text == null ? "" : text).replace(/[&<>]/g, function (c) {
    return ({ "&": "&amp;", "<": "&lt;", ">": "&gt;" })[c] || c;
  });
}

function normalizeHandle(value) {
  var clean = String(value == null ? "" : value).trim().replace(/^@/, "").toLowerCase();
  return /^[a-z0-9_]{4,32}$/.test(clean) ? clean : null;
}

function isTelegramSafeUrl(url) {
  if (!/^https?:\/\//i.test(String(url || ""))) return false;
  var parsed = parseHttpUrl_(url);
  if (!parsed) return false;
  return ["localhost", "127.0.0.1", "0.0.0.0", "::1", "[::1]"].indexOf(parsed.hostname) === -1;
}

function normalizeWhatsapp(value) {
  var digits = String(value == null ? "" : value).replace(/\D/g, "");
  if (!digits) return CFG.DEFAULT_WHATSAPP;
  if (digits.indexOf("62") === 0) return "0" + digits.slice(2);
  if (digits.indexOf("0") === 0) return digits;
  return "0" + digits;
}

function whatsappLink(value) {
  var digits = normalizeWhatsapp(value).replace(/\D/g, "");
  var wa = digits.indexOf("0") === 0 ? "62" + digits.slice(1) : digits;
  return "https://wa.me/" + wa;
}

function normalizeInstagramUrl(value) {
  var raw = String(value == null ? "" : value).trim();
  if (!raw) return CFG.DEFAULT_INSTAGRAM_URL;
  var withProtocol = /^https?:\/\//i.test(raw)
    ? raw
    : "https://www.instagram.com/" + raw.replace(/^@/, "").replace(/^instagram\.com\//i, "") + "/";
  var parsed = parseHttpUrl_(withProtocol);
  if (!parsed) return CFG.DEFAULT_INSTAGRAM_URL;
  if (!/instagram\.com$/i.test(parsed.hostname) && !/\.instagram\.com$/i.test(parsed.hostname)) return CFG.DEFAULT_INSTAGRAM_URL;
  var pathname = parsed.pathname || "/";
  if (pathname.charAt(pathname.length - 1) !== "/") pathname += "/";
  return "https://www.instagram.com" + pathname;
}

function cfgFallbackHandle() {
  var m = String(CFG.DEFAULT_INSTAGRAM_URL || "").match(/instagram\.com\/([A-Za-z0-9_.]+)/i);
  return m && m[1] ? "@" + m[1] : "@" + String(CFG.SHORT_BRAND || "tugaskawan").toLowerCase();
}

function instagramHandleFromUrl(url) {
  var parsed = parseHttpUrl_(normalizeInstagramUrl(url));
  if (!parsed) return cfgFallbackHandle();
  var part = parsed.pathname.split("/").filter(Boolean)[0];
  return part ? "@" + part : cfgFallbackHandle();
}

function siteUrlForTelegram(path) {
  path = path || "";
  if (String(CFG.SITE_URL).indexOf("https://") === 0 && isTelegramSafeUrl(CFG.SITE_URL)) return CFG.SITE_URL + path;
  return null;
}

function makeContext(chat, from, explicitThreadId) {
  var threadId = explicitThreadId || (chat && chat.message_thread_id) || null;
  var chatId = String((chat && chat.id) || "");
  return {
    chatId: chatId,
    threadId: threadId && Number(threadId) > 0 ? Number(threadId) : null,
    isTopic: !!((chat && chat.is_topic_message) || (threadId && Number(threadId) > 0)),
    chat: chat || {},
    from: from || {},
    key: chatId + ":" + (threadId && Number(threadId) > 0 ? Number(threadId) : 0)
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
  if (v === "topic" || v === "topics" || v === "topik" || v === "group_topic" || v === "group_topics") return "topics";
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
  try { return JSON.parse(raw); } catch (e) { return null; }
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
