// Konfigurasi bot Telegram SUMBARHUB (Apps Script)
// Set nilai sensitif di Script Properties (Project Settings > Script properties):
// TELEGRAM_BOT_TOKEN, SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, SITE_URL
// Opsional: WEBHOOK_SECRET, ADMIN_CHAT_IDS (fallback darurat; admin utama di DB BotAdmin)
//
// Identitas dan teks promo berasal dari BotSetting/BotProfileConfig di Supabase.
// Script Properties hanya menyimpan token, kredensial Supabase, dan URL origin website.

// Parser URL sederhana yang kompatibel Apps Script (global URL tidak tersedia di V8 Apps Script).
function parseHttpUrl_(raw) {
  var s = String(raw || "").trim();
  var m = /^(https?):\/\/([^\/?#]*)([^?#]*)(\?[^#]*)?(#.*)?$/i.exec(s);
  if (!m) return null;
  var auth = m[2] || "";
  var username = "";
  var password = "";
  var host = auth;
  var at = auth.lastIndexOf("@");
  if (at !== -1) {
    var cred = auth.slice(0, at);
    host = auth.slice(at + 1);
    var ci = cred.indexOf(":");
    username = ci === -1 ? cred : cred.slice(0, ci);
    password = ci === -1 ? "" : cred.slice(ci + 1);
  }
  if (!host) return null;
  var hostname = host;
  var hp = /^(\[[^\]]+\]|[^:]+)(?::\d+)?$/.exec(host);
  if (hp) hostname = hp[1];
  return {
    protocol: m[1].toLowerCase() + ":",
    host: host.toLowerCase(),
    hostname: hostname.toLowerCase(),
    username: username,
    password: password,
    pathname: m[3] || "/",
    search: m[4] || "",
    hash: m[5] || ""
  };
}

function profileText_(row, key, maxLength) {
  var value = String(row && row[key] != null ? row[key] : "").trim();
  if (!value || value.length > maxLength) {
    throw new Error("BotProfileConfig." + key + " kosong atau tidak valid.");
  }
  return value;
}

function profileInstagramUrl_(value) {
  var raw = String(value || "").trim();
  if (/^(?:www\.)?instagram\.com\//i.test(raw)) raw = "https://" + raw;
  var handle = raw;
  if (/^https?:\/\//i.test(raw)) {
    var url = parseHttpUrl_(raw);
    if (!url) {
      throw new Error("Instagram BotProfileConfig tidak valid.");
    }
    if (!/^(?:www\.)?instagram\.com$/i.test(url.hostname)) {
      throw new Error("Instagram BotProfileConfig tidak valid.");
    }
    var segments = url.pathname.split("/").filter(Boolean);
    if (segments.length !== 1) throw new Error("Instagram BotProfileConfig tidak valid.");
    handle = segments[0];
  }
  handle = String(handle).replace(/^@/, "").replace(/\/+$/, "");
  if (!/^[A-Za-z0-9._]{1,30}$/.test(handle)) {
    throw new Error("Instagram BotProfileConfig tidak valid.");
  }
  return "https://www.instagram.com/" + handle + "/";
}

function validSiteOrigin_(value) {
  var url = parseHttpUrl_(value);
  if (!url) return false;
  return url.protocol === "https:"
    && url.pathname === "/"
    && !url.search
    && !url.hash
    && !url.username
    && !url.password
    && !/^(?:localhost|127\.0\.0\.1|0\.0\.0\.0|\[::1\]|::1)$/i.test(url.hostname);
}

function profileWhatsapp_(value) {
  var digits = String(value || "").replace(/\D/g, "");
  if (digits.indexOf("0") === 0) digits = "62" + digits.slice(1);
  else if (digits.indexOf("8") === 0) digits = "62" + digits;
  if (!/^\d{8,15}$/.test(digits)) {
    throw new Error("WhatsApp BotProfileConfig tidak valid.");
  }
  return digits;
}

var CFG = (function () {
  var props = PropertiesService.getScriptProperties();
  function p(key, fallback) {
    var v = props.getProperty(key);
    return v === null || v === undefined || String(v).trim() === "" ? (fallback || "") : String(v).trim();
  }
  var siteRaw = p("SITE_URL", p("NEXT_PUBLIC_SITE_URL", "")).replace(/\/+$/, "");
  var site = /^https:\/\/(?:www\.)?sumbarhub\.id$/i.test(siteRaw)
    ? "https://www.lokersumbarhub.web.id"
    : siteRaw;
  var supabaseUrl = p("SUPABASE_URL", p("NEXT_PUBLIC_SUPABASE_URL", "")).replace(/\/+$/, "");
  var supabaseKey = p("SUPABASE_SERVICE_ROLE_KEY", p("SUPABASE_SECRET_KEY", ""));

  function dbRows(path) {
    var cacheKey = "cfg:db:" + path;
    var cache = CacheService.getScriptCache();
    var cached = null;
    try {
      cached = cache.get(cacheKey);
    } catch (cacheError) {
      Logger.log("Supabase config cache read failed; loading live config.");
    }
    if (cached) {
      try {
        var parsed = JSON.parse(cached);
        if (Array.isArray(parsed)) return parsed;
      } catch (cacheParseError) {
        try {
          cache.remove(cacheKey);
        } catch (cacheRemoveError) {
          Logger.log("Invalid config cache could not be removed.");
        }
        Logger.log("Invalid cached Supabase config; loading live config.");
      }
    }
    var res = UrlFetchApp.fetch(supabaseUrl + path, {
      method: "get",
      headers: {
        "apikey": supabaseKey,
        "Authorization": "Bearer " + supabaseKey,
        "Accept": "application/json"
      },
      muteHttpExceptions: true
    });
    var code = Number(res.getResponseCode()) || 0;
    if (code < 200 || code >= 300) {
      throw new Error("Supabase config request failed (HTTP " + code + ").");
    }
    var data;
    try {
      data = JSON.parse(res.getContentText() || "[]");
    } catch (e) {
      throw new Error("Supabase config response is not valid JSON.");
    }
    if (!Array.isArray(data)) throw new Error("Supabase config response must be an array.");
    try {
      cache.put(cacheKey, JSON.stringify(data), 60);
    } catch (cacheWriteError) {
      Logger.log("Supabase config cache write failed; live config was loaded.");
    }
    return data;
  }

  var profileConfig = null;
  var profileError = "";
  try {
    if (!supabaseUrl || !supabaseKey) {
      throw new Error("Supabase URL dan service key wajib dikonfigurasi.");
    }
    var settings = {};
    var settingPath = "/rest/v1/BotSetting?select=key,value" +
      "&key=in.(BOT_PROFILE,TUGASKAWAN_INSTAGRAM,TUGASKAWAN_WHATSAPP)";
    dbRows(settingPath).forEach(function (row) {
      if (!row || !row.key) return;
      settings[String(row.key)] = row.value == null
        ? ""
        : String(row.value).trim();
    });
    var profile = String(settings.BOT_PROFILE || "").toLowerCase();
    if (!/^[a-z0-9_-]{1,50}$/.test(profile)) {
      throw new Error("BotSetting.BOT_PROFILE kosong atau tidak valid.");
    }
    var profilePath = "/rest/v1/BotProfileConfig?select=" +
      "profile,brand,shortBrand,path,instagram,whatsapp,promo" +
      "&profile=eq." + encodeURIComponent(profile) + "&limit=1";
    var rows = dbRows(profilePath);
    var row = rows.length ? rows[0] : null;
    if (!row || String(row.profile || "").toLowerCase() !== profile) {
      throw new Error("BotProfileConfig tidak ditemukan untuk profil aktif: " + profile + ".");
    }
    var path = profileText_(row, "path", 200);
    if (!/^\/[A-Za-z0-9/_-]*$/.test(path)) {
      throw new Error("BotProfileConfig.path harus berupa path internal website.");
    }
    var instagramValue = profile === "tugaskawan" && settings.TUGASKAWAN_INSTAGRAM
      ? settings.TUGASKAWAN_INSTAGRAM
      : profileText_(row, "instagram", 100);
    var whatsappValue = profile === "tugaskawan" && settings.TUGASKAWAN_WHATSAPP
      ? settings.TUGASKAWAN_WHATSAPP
      : profileText_(row, "whatsapp", 30);
    var promo = profileText_(row, "promo", 3000);
    profileConfig = {
      profile: profile,
      brand: profileText_(row, "brand", 100),
      shortBrand: profileText_(row, "shortBrand", 60),
      path: path,
      instagramUrl: profileInstagramUrl_(instagramValue),
      whatsapp: profileWhatsapp_(whatsappValue),
      promo: promo.replace(/(Website\s*:\s*)\/[A-Za-z0-9/_-]*/i, "$1" + site + path)
    };
  } catch (error) {
    profileError = String(error && error.message ? error.message : error);
  }

  return {
    PROFILE: profileConfig ? profileConfig.profile : "",
    BRAND: profileConfig ? profileConfig.brand : "",
    SHORT_BRAND: profileConfig ? profileConfig.shortBrand : "",
    PROFILE_PATH: profileConfig ? profileConfig.path : "",
    TOKEN: p("TELEGRAM_BOT_TOKEN", ""),
    SUPABASE_URL: supabaseUrl,
    SUPABASE_KEY: supabaseKey,
    SITE_URL: site,
    ADMIN_CHAT_IDS: p("ADMIN_CHAT_IDS", p("TELEGRAM_CHAT_ID", "")),
    WEBHOOK_SECRET: p("WEBHOOK_SECRET", ""),
    BUCKET: "uploads",
    DEFAULT_INSTAGRAM_URL: profileConfig ? profileConfig.instagramUrl : "",
    DEFAULT_WHATSAPP: profileConfig ? profileConfig.whatsapp : "",
    DEFAULT_PROMO: profileConfig ? profileConfig.promo : "",
    PROFILE_ERROR: profileError
  };
})();

function cfgAdminIds() {
  return String(CFG.ADMIN_CHAT_IDS || "")
    .split(",")
    .map(function (s) { return String(s || "").trim(); })
    .filter(Boolean);
}

function cfgMissing() {
  var missing = [];
  if (!CFG.TOKEN) missing.push("TELEGRAM_BOT_TOKEN");
  if (!CFG.SUPABASE_URL) missing.push("SUPABASE_URL");
  if (!CFG.SUPABASE_KEY) missing.push("SUPABASE_SERVICE_ROLE_KEY");
  if (!CFG.SITE_URL) missing.push("SITE_URL");
  else if (!validSiteOrigin_(CFG.SITE_URL)) {
    missing.push("SITE_URL harus berupa origin HTTPS publik");
  }
  if (CFG.PROFILE_ERROR) missing.push(CFG.PROFILE_ERROR);
  return missing;
}
