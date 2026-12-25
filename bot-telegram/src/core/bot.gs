// Utilitas teks, nomor, dan URL (tanpa state/context).

function nowIso() {
  return new Date().toISOString();
}

function escapeHtml(text) {
  return String(text == null ? "" : text).replace(/[&<>]/g, function (c) {
    return ({ "&": "&amp;", "<": "&lt;", ">": "&gt;" })[c] || c;
  });
}

function normalizeHandle(value) {
  var clean = String(value == null ? "" : value)
    .trim()
    .replace(/^@/, "")
    .toLowerCase();
  return /^[a-z0-9_]{4,32}$/.test(clean) ? clean : null;
}

function isTelegramSafeUrl(url) {
  if (!/^https?:\/\//i.test(String(url || ""))) return false;
  var parsed = parseHttpUrl_(url);
  if (!parsed) return false;
  var blocked = ["localhost", "127.0.0.1", "0.0.0.0", "::1", "[::1]"];
  return blocked.indexOf(parsed.hostname) === -1;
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
    : "https://www.instagram.com/" +
      raw.replace(/^@/, "").replace(/^instagram\.com\//i, "") +
      "/";
  var parsed = parseHttpUrl_(withProtocol);
  if (!parsed) return CFG.DEFAULT_INSTAGRAM_URL;
  if (!/instagram\.com$/i.test(parsed.hostname) &&
      !/\.instagram\.com$/i.test(parsed.hostname)) {
    return CFG.DEFAULT_INSTAGRAM_URL;
  }
  var pathname = parsed.pathname || "/";
  if (pathname.charAt(pathname.length - 1) !== "/") pathname += "/";
  return "https://www.instagram.com" + pathname;
}

function cfgFallbackHandle() {
  var m = String(CFG.DEFAULT_INSTAGRAM_URL || "")
    .match(/instagram\.com\/([A-Za-z0-9_.]+)/i);
  if (m && m[1]) return "@" + m[1];
  return "@" + String(CFG.SHORT_BRAND || "tugaskawan").toLowerCase();
}

function instagramHandleFromUrl(url) {
  var parsed = parseHttpUrl_(normalizeInstagramUrl(url));
  if (!parsed) return cfgFallbackHandle();
  var part = parsed.pathname.split("/").filter(Boolean)[0];
  return part ? "@" + part : cfgFallbackHandle();
}

function siteUrlForTelegram(path) {
  path = path || "";
  if (String(CFG.SITE_URL).indexOf("https://") === 0 &&
      isTelegramSafeUrl(CFG.SITE_URL)) {
    return CFG.SITE_URL + path;
  }
  return null;
}
