-- Brand identity update: KawanNugas
UPDATE "BotPromo"
SET
    "instagramUrl" = 'https://www.instagram.com/kawannugas.id/',
    "ctaUrl" = 'https://www.instagram.com/kawannugas.id/',
    "enabled" = true,
    "message" = E'📚 KAWANNUGAS — Bantuan Akademik & Layanan Digital 📍 Padang & Sumatera Barat\n\nButuh pendampingan makalah, PPT, olah data, atau desain? KawanNugas siap bantu lewat konsultasi, penyuntingan, dan bantuan teknis yang rapi, jelas, dan tepat waktu ✨\n\n📌 Layanan Pendampingan:\n• Konsultasi & penyuntingan makalah, skripsi, jurnal, esai, KTI, laporan\n• Desain & penyempurnaan PPT, modul ajar, resume\n• Olah data SPSS/Excel & visualisasi hasil\n• Desain grafis, ketik/tulis, dan layanan digital\n• Bantuan teknis website & multimedia\n\n✅ Kenapa KawanNugas:\n• Pendampingan & konsultasi, menjaga integritas akademik\n• Respons cepat, komunikasi jelas\n• Hasil rapi, revisi ramah, privasi terjaga\n• Melayani Padang & seluruh Sumatera Barat\n\n📞 Konsultasi:\nWhatsApp : wa.me/6283186076296\nInstagram : @kawannugas.id (https://www.instagram.com/kawannugas.id/)\n\n🕖 OPEN : 07.00 - 23.00 WIB'
WHERE "id" = 'default';

UPDATE "BotBroadcast"
SET
    "title" = 'Promosi KawanNugas — Bantuan Akademik Padang & Sumbar',
    "message" = E'📚 KAWANNUGAS — Bantuan Akademik & Layanan Digital 📍 Padang & Sumatera Barat\n\nButuh pendampingan makalah, PPT, olah data, atau desain? KawanNugas siap bantu lewat konsultasi, penyuntingan, dan bantuan teknis yang rapi, jelas, dan tepat waktu ✨\n\n📌 Layanan Pendampingan:\n• Konsultasi & penyuntingan makalah, skripsi, jurnal, esai, KTI, laporan\n• Desain & penyempurnaan PPT, modul ajar, resume\n• Olah data SPSS/Excel & visualisasi hasil\n• Desain grafis, ketik/tulis, dan layanan digital\n• Bantuan teknis website & multimedia\n\n✅ Kenapa KawanNugas:\n• Pendampingan & konsultasi, menjaga integritas akademik\n• Respons cepat, komunikasi jelas\n• Hasil rapi, revisi ramah, privasi terjaga\n• Melayani Padang & seluruh Sumatera Barat\n\n📞 Konsultasi:\nWhatsApp : wa.me/6283186076296\nInstagram : @kawannugas.id (https://www.instagram.com/kawannugas.id/)\n\n🕖 OPEN : 07.00 - 23.00 WIB',
    "ctaUrl" = 'https://www.instagram.com/kawannugas.id/',
    "scope" = 'groups'
WHERE "id" = 'default_promo';
