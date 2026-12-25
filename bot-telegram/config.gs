// Konfigurasi bot Telegram SUMBARHUB (Apps Script)
// Set nilai sensitif di Script Properties (Project Settings > Script properties):
// TELEGRAM_BOT_TOKEN, SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, SITE_URL
// Profil layanan: BOT_PROFILE = tugaskawan | lokersumbarhub | sumbarhub
// Opsional: WEBHOOK_SECRET, ADMIN_CHAT_IDS (fallback darurat; admin utama di DB BotAdmin)
//
// PENTING: Pesan promo /start & broadcast dikelola di DATABASE (tabel BotPromo/BotBroadcast),
// bukan hardcode di sini. Edit lewat web admin atau menu bot Telegram.

var CFG = (function () {
  var props = PropertiesService.getScriptProperties();
  function p(key, fallback) {
    var v = props.getProperty(key);
    return v === null || v === undefined || String(v).trim() === "" ? (fallback || "") : String(v).trim();
  }
  var site = p("SITE_URL", p("NEXT_PUBLIC_SITE_URL", "http://localhost:3000")).replace(/\/+$/, "");
  var requestedProfile = p("BOT_PROFILE", p("SERVICE_PROFILE", "tugaskawan")).toLowerCase();

  var profiles = {
    tugaskawan: {
      brand: "TugasKawan by SUMBARHUB",
      shortBrand: "TugasKawan",
      path: "/tugaskawan",
      instagram: "tugaskawan.id",
      whatsapp: "083186076296",
      promo: "📚 TUGASKAWAN BY SUMBARHUB — Pendampingan Akademik & Layanan Kreatif 📍 Padang & Sumatera Barat\n\nButuh pendampingan makalah, PPT, olah data, atau desain? TugasKawan siap bantu lewat konsultasi, penyuntingan, dan bantuan teknis yang rapi, jelas, dan tepat waktu ✨\n\n📌 Layanan Pendampingan:\n• Konsultasi & penyuntingan makalah, skripsi, jurnal, esai, KTI, laporan\n• Desain & penyempurnaan PPT, modul ajar, resume\n• Olah data SPSS/Excel & visualisasi hasil\n• Desain grafis, ketik/tulis, dan layanan digital\n• Bantuan teknis website & multimedia\n\n✅ Kenapa TugasKawan:\n• Pendampingan & konsultasi, menjaga integritas akademik\n• Respons cepat, komunikasi jelas\n• Hasil rapi, revisi ramah, privasi terjaga\n• Melayani Padang & seluruh Sumatera Barat\n\n📞 Konsultasi:\nWhatsApp : wa.me/6283186076296\nInstagram : @tugaskawan.id (https://www.instagram.com/tugaskawan.id/)\nWebsite : " + site + "/tugaskawan\n\n🕖 OPEN : 07.00 - 23.00 WIB"
    },
    lokersumbarhub: {
      brand: "LokerSumbarHub by SUMBARHUB",
      shortBrand: "LokerSumbarHub",
      path: "/loker",
      instagram: "lokersumbarhub",
      whatsapp: "083186076296",
      promo: "💼 LOKERSUMBARHUB BY SUMBARHUB — Informasi Lowongan Kerja Sumatera Barat 📍 Padang & Sumbar\n\nCari lowongan kerja terbaru, informasi karier, dan peluang kerja dari perusahaan di seluruh kabupaten/kota Sumatera Barat.\n\n📌 Fitur untuk Pencari Kerja:\n• Lowongan kerja Padang, Bukittinggi, Pekanbaru (Sumbar) & sekitarnya\n• Buat profil & CV, simpan lowongan, lamar langsung\n• Pantau status lamaran & notifikasi terbaru\n\n🏢 Untuk Perusahaan:\n• Pasang lowongan, kelola kandidat, verifikasi akun\n\n📞 Kontak & Informasi:\nWhatsApp : wa.me/6283186076296\nInstagram : @lokersumbarhub (https://www.instagram.com/lokersumbarhub/)\nWebsite : " + site + "/loker\n\nTemukan peluang, bangun karier bersama LokerSumbarHub ✨"
    },
    sumbarhub: {
      brand: "SUMBARHUB",
      shortBrand: "SUMBARHUB",
      path: "/",
      instagram: "tugaskawan.id",
      whatsapp: "083186076296",
      promo: "🌟 SUMBARHUB — One Hub. Two Solutions. 📍 Sumatera Barat\n\nSatu tempat untuk peluang karier dan dukungan akademik:\n\n💼 LokerSumbarHub — Lowongan kerja, profil & lamaran\n📚 TugasKawan — Pendampingan akademik, PPT, olah data & layanan kreatif\n\n🌐 Buka ekosistem: " + site + "\n📷 Instagram: @lokersumbarhub & @tugaskawan.id\n💬 WhatsApp : wa.me/6283186076296"
    }
  };

  var profile = profiles[requestedProfile] ? requestedProfile : "tugaskawan";
  var active = profiles[profile];

  return {
    PROFILE: profile,
    BRAND: active.brand,
    SHORT_BRAND: active.shortBrand,
    PROFILE_PATH: active.path,
    TOKEN: p("TELEGRAM_BOT_TOKEN", ""),
    SUPABASE_URL: p("SUPABASE_URL", p("NEXT_PUBLIC_SUPABASE_URL", "")),
    SUPABASE_KEY: p("SUPABASE_SERVICE_ROLE_KEY", p("SUPABASE_SECRET_KEY", "")),
    SITE_URL: site,
    ADMIN_CHAT_IDS: p("ADMIN_CHAT_IDS", p("TELEGRAM_CHAT_ID", "")),
    WEBHOOK_SECRET: p("WEBHOOK_SECRET", ""),
    BUCKET: "uploads",
    DEFAULT_INSTAGRAM_URL: p("DEFAULT_INSTAGRAM_URL", "https://www.instagram.com/" + active.instagram + "/"),
    DEFAULT_WHATSAPP: p("DEFAULT_WHATSAPP", active.whatsapp),
    DEFAULT_PROMO: p("DEFAULT_PROMO", active.promo)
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
