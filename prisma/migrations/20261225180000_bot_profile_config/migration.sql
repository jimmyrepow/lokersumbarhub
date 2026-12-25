CREATE TABLE IF NOT EXISTS "BotProfileConfig" (
    "profile" TEXT NOT NULL,
    "brand" TEXT NOT NULL,
    "shortBrand" TEXT NOT NULL,
    "path" TEXT NOT NULL,
    "instagram" TEXT NOT NULL,
    "whatsapp" TEXT NOT NULL,
    "promo" TEXT NOT NULL,
    "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "BotProfileConfig_pkey" PRIMARY KEY ("profile")
);

INSERT INTO "BotProfileConfig" ("profile", "brand", "shortBrand", "path", "instagram", "whatsapp", "promo", "updatedAt") VALUES
('tugaskawan', 'TugasKawan by SUMBARHUB', 'TugasKawan', '/tugaskawan', 'tugaskawan.id', '6283186076296', $$📚 TUGASKAWAN BY SUMBARHUB — Pendampingan Akademik & Layanan Kreatif 📍 Padang & Sumatera Barat

Butuh pendampingan makalah, PPT, olah data, atau desain? TugasKawan siap bantu lewat konsultasi, penyuntingan, dan bantuan teknis yang rapi, jelas, dan tepat waktu ✨

📌 Layanan Pendampingan:
• Konsultasi & penyuntingan makalah, skripsi, jurnal, esai, KTI, laporan
• Desain & penyempurnaan PPT, modul ajar, resume
• Olah data SPSS/Excel & visualisasi hasil
• Desain grafis, ketik/tulis, dan layanan digital
• Bantuan teknis website & multimedia

✅ Kenapa TugasKawan:
• Pendampingan & konsultasi, menjaga integritas akademik
• Respons cepat, komunikasi jelas
• Hasil rapi, revisi ramah, privasi terjaga
• Melayani Padang & seluruh Sumatera Barat

📞 Konsultasi:
WhatsApp : wa.me/6283186076296
Instagram : @tugaskawan.id (https://www.instagram.com/tugaskawan.id/)
Website : /tugaskawan

🕖 OPEN : 07.00 - 23.00 WIB$$, NOW()),
('lokersumbarhub', 'LokerSumbarHub by SUMBARHUB', 'LokerSumbarHub', '/loker', 'lokersumbarhub', '6283186076296', $$💼 LOKERSUMBARHUB BY SUMBARHUB — Informasi Lowongan Kerja Sumatera Barat 📍 Padang & Sumbar

Cari lowongan kerja terbaru, informasi karier, dan peluang kerja dari perusahaan di seluruh kabupaten/kota Sumatera Barat.

📌 Fitur untuk Pencari Kerja:
• Lowongan kerja Padang, Bukittinggi, Pariaman, Payakumbuh & seluruh Sumbar
• Buat profil & CV, simpan lowongan, lamar langsung
• Pantau status lamaran & notifikasi terbaru

🏢 Untuk Perusahaan:
• Pasang lowongan, kelola kandidat, verifikasi akun

📞 Kontak & Informasi:
WhatsApp : wa.me/6283186076296
Instagram : @lokersumbarhub (https://www.instagram.com/lokersumbarhub/)
Website : /loker

Temukan peluang, bangun karier bersama LokerSumbarHub ✨$$, NOW()),
('sumbarhub', 'SUMBARHUB', 'SUMBARHUB', '/', 'tugaskawan.id', '6283186076296', $$🌟 SUMBARHUB — One Hub. Two Solutions. 📍 Sumatera Barat

Satu tempat untuk peluang karier dan dukungan akademik:

💼 LokerSumbarHub — Lowongan kerja, profil & lamaran
📚 TugasKawan — Pendampingan akademik, PPT, olah data & layanan kreatif

🌐 Buka ekosistem: /
📷 Instagram: @lokersumbarhub & @tugaskawan.id
💬 WhatsApp : wa.me/6283186076296$$, NOW())
ON CONFLICT ("profile") DO UPDATE SET
  "brand" = EXCLUDED."brand",
  "shortBrand" = EXCLUDED."shortBrand",
  "path" = EXCLUDED."path",
  "instagram" = EXCLUDED."instagram",
  "whatsapp" = EXCLUDED."whatsapp",
  "promo" = EXCLUDED."promo",
  "updatedAt" = NOW();
