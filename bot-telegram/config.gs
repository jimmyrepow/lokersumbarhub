// Konfigurasi bot Telegram SUMBARHUB (Apps Script)
// Set nilai sensitif di Script Properties (Project Settings > Script properties):
// TELEGRAM_BOT_TOKEN, SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, SITE_URL
// Opsional: WEBHOOK_SECRET, ADMIN_CHAT_IDS (fallback darurat; admin utama di DB BotAdmin)
//
// PENTING: Identitas bot (BOT_PROFILE), Instagram, WhatsApp, dan promo dibaca dari DATABASE:
// - BotSetting: key BOT_PROFILE, TUGASKAWAN_INSTAGRAM, TUGASKAWAN_WHATSAPP
// - BotProfileConfig: brand, path, instagram, whatsapp, promo per profil
// Jangan taruh nilai-nilai ini di .env atau Script Properties. Nilai di bawah hanya fallback
// bila database belum bisa diakses.

var CFG = (function () {
  var props = PropertiesService.getScriptProperties();
  function p(key, fallback) {
    var v = props.getProperty(key);
    return v === null || v === undefined || String(v).trim() === "" ? (fallback || "") : String(v).trim();
  }
  var site = p("SITE_URL", p("NEXT_PUBLIC_SITE_URL", "http://localhost:3000")).replace(/\/+$/, "");
  var supabaseUrl = p("SUPABASE_URL", p("NEXT_PUBLIC_SUPABASE_URL", "")).replace(/\/+$/, "");
  var supabaseKey = p("SUPABASE_SERVICE_ROLE_KEY", p("SUPABASE_SECRET_KEY", ""));

  function dbRows(path) {
    if (!supabaseUrl || !supabaseKey) return [];
    try {
      var cache = CacheService.getScriptCache();
      var cacheKey = "cfg:db:" + path;
      var cached = cache.get(cacheKey);
      if (cached) {
        var parsed = JSON.parse(cached);
        return Array.isArray(parsed) ? parsed : [];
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
      if (code < 200 || code >= 300) return [];
      var data = JSON.parse(res.getContentText() || "[]");
      var rows = Array.isArray(data) ? data : [];
      try { cache.put(cacheKey, JSON.stringify(rows), 300); } catch (e) {}
      return rows;
    } catch (e) {
      return [];
    }
  }

  var settings = {};
  dbRows("/rest/v1/BotSetting?select=key,value&key=in.(BOT_PROFILE,TUGASKAWAN_INSTAGRAM,TUGASKAWAN_WHATSAPP)").forEach(function (row) {
    if (row && row.key) settings[String(row.key)] = row.value == null ? "" : String(row.value).trim();
  });

  var requestedProfile = String(settings.BOT_PROFILE || "tugaskawan").toLowerCase();

  var profiles = {
    tugaskawan: {
      brand: "TugasKawan by SUMBARHUB",
      shortBrand: "TugasKawan",
      path: "/tugaskawan",
      instagram: "tugaskawan.id",
      whatsapp: "6283186076296",
      promo: "📚 TUGASKAWAN BY SUMBARHUB — Pendampingan Akademik & Layanan Kreatif 📍 Padang & Sumatera Barat\n\nButuh pendampingan makalah, PPT, olah data, atau desain? TugasKawan siap bantu lewat konsultasi, penyuntingan, dan bantuan teknis yang rapi, jelas, dan tepat waktu ✨\n\n📌 Layanan Pendampingan:\n• Konsultasi & penyuntingan makalah, skripsi, jurnal, esai, KTI, laporan\n• Desain & penyempurnaan PPT, modul ajar, resume\n• Olah data SPSS/Excel & visualisasi hasil\n• Desain grafis, ketik/tulis, dan layanan digital\n• Bantuan teknis website & multimedia\n\n✅ Kenapa TugasKawan:\n• Pendampingan & konsultasi, menjaga integritas akademik\n• Respons cepat, komunikasi jelas\n• Hasil rapi, revisi ramah, privasi terjaga\n• Melayani Padang & seluruh Sumatera Barat\n\n📞 Konsultasi:\nWhatsApp : wa.me/6283186076296\nInstagram : @tugaskawan.id (https://www.instagram.com/tugaskawan.id/)\nWebsite : " + site + "/tugaskawan\n\n🕖 OPEN : 07.00 - 23.00 WIB"
    },
    lokersumbarhub: {
      brand: "LokerSumbarHub by SUMBARHUB",
      shortBrand: "LokerSumbarHub",
      path: "/loker",
      instagram: "lokersumbarhub",
      whatsapp: "6283186076296",
      promo: "💼 LOKERSUMBARHUB BY SUMBARHUB — Informasi Lowongan Kerja Sumatera Barat 📍 Padang & Sumbar\n\nCari lowongan kerja terbaru, informasi karier, dan peluang kerja dari perusahaan di seluruh kabupaten/kota Sumatera Barat.\n\n📌 Fitur untuk Pencari Kerja:\n• Lowongan kerja Padang, Bukittinggi, Pekanbaru (Sumbar) & sekitarnya\n• Buat profil & CV, simpan lowongan, lamar langsung\n• Pantau status lamaran & notifikasi terbaru\n\n🏢 Untuk Perusahaan:\n• Pasang lowongan, kelola kandidat, verifikasi akun\n\n📞 Kontak & Informasi:\nWhatsApp : wa.me/6283186076296\nInstagram : @lokersumbarhub (https://www.instagram.com/lokersumbarhub/)\nWebsite : " + site + "/loker\n\nTemukan peluang, bangun karier bersama LokerSumbarHub ✨"
    },
    sumbarhub: {
      brand: "SUMBARHUB",
      shortBrand: "SUMBARHUB",
      path: "/",
      instagram: "tugaskawan.id",
      whatsapp: "6283186076296",
      promo: "🌟 SUMBARHUB — One Hub. Two Solutions. 📍 Sumatera Barat\n\nSatu tempat untuk peluang karier dan dukungan akademik:\n\n💼 LokerSumbarHub — Lowongan kerja, profil & lamaran\n📚 TugasKawan — Pendampingan akademik, PPT, olah data & layanan kreatif\n\n🌐 Buka ekosistem: " + site + "\n📷 Instagram: @lokersumbarhub & @tugaskawan.id\n💬 WhatsApp : wa.me/6283186076296"
    }
  };

  var profile = profiles[requestedProfile] ? requestedProfile : "tugaskawan";
  var active = profiles[profile];
  var dbProfile = dbRows("/rest/v1/BotProfileConfig?select=*&profile=eq." + encodeURIComponent(profile) + "&limit=1")[0];
  if (dbProfile) {
    active = {
      brand: dbProfile.brand || active.brand,
      shortBrand: dbProfile.shortBrand || active.shortBrand,
      path: dbProfile.path || active.path,
      instagram: dbProfile.instagram || active.instagram,
      whatsapp: dbProfile.whatsapp || active.whatsapp,
      promo: dbProfile.promo || active.promo
    };
  }
  if (profile === "tugaskawan") {
    if (settings.TUGASKAWAN_INSTAGRAM) active.instagram = settings.TUGASKAWAN_INSTAGRAM;
    if (settings.TUGASKAWAN_WHATSAPP) active.whatsapp = settings.TUGASKAWAN_WHATSAPP;
  }
  var instagramHandle = String(active.instagram || "").trim().replace(/^@/, "").replace(/^https?:\/\/(www\.)?instagram\.com\//i, "").replace(/\/+$/, "");

  return {
    PROFILE: profile,
    BRAND: active.brand,
    SHORT_BRAND: active.shortBrand,
    PROFILE_PATH: active.path,
    TOKEN: p("TELEGRAM_BOT_TOKEN", ""),
    SUPABASE_URL: supabaseUrl,
    SUPABASE_KEY: supabaseKey,
    SITE_URL: site,
    ADMIN_CHAT_IDS: p("ADMIN_CHAT_IDS", p("TELEGRAM_CHAT_ID", "")),
    WEBHOOK_SECRET: p("WEBHOOK_SECRET", ""),
    BUCKET: "uploads",
    DEFAULT_INSTAGRAM_URL: "https://www.instagram.com/" + instagramHandle + "/",
    DEFAULT_WHATSAPP: String(active.whatsapp || "").trim(),
    DEFAULT_PROMO: active.promo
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
  return missing;
}
