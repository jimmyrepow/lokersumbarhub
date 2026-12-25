-- AlterTable
ALTER TABLE "BotPromo"
    ADD COLUMN "instagramUrl" TEXT,
    ADD COLUMN "whatsapp" TEXT;

UPDATE "BotPromo"
SET
    "instagramUrl" = 'https://www.instagram.com/kawannugas.id/',
    "whatsapp" = '083186076296',
    "ctaUrl" = 'https://www.instagram.com/kawannugas.id/',
    "enabled" = true,
    "message" = E'📚 KAWANNUGAS — Bantuan Akademik & Layanan Digital 📍 Padang & Sumatera Barat\n\nButuh pendampingan makalah, PPT, olah data, atau desain? KawanNugas siap bantu lewat konsultasi, penyuntingan, dan bantuan teknis yang rapi, jelas, dan tepat waktu ✨\n\n📌 Layanan Pendampingan:\n• Konsultasi & penyuntingan makalah, skripsi, jurnal, esai, KTI, laporan\n• Desain & penyempurnaan PPT, modul ajar, resume\n• Olah data SPSS/Excel & visualisasi hasil\n• Desain grafis, ketik/tulis, dan layanan digital\n• Bantuan teknis website & multimedia\n\n✅ Kenapa KawanNugas:\n• Pendampingan & konsultasi, menjaga integritas akademik\n• Respons cepat, komunikasi jelas\n• Hasil rapi, revisi ramah, privasi terjaga\n• Melayani Padang & seluruh Sumatera Barat\n\n📞 Konsultasi:\nWhatsApp : wa.me/6283186076296\nInstagram : @kawannugas.id (https://www.instagram.com/kawannugas.id/)\n\n🕖 OPEN : 07.00 - 23.00 WIB'
WHERE "id" = 'default';

INSERT INTO "BotBroadcast" ("id", "title", "message", "ctaUrl", "scope", "targetChatId", "targetThreadId", "enabled", "sentCount", "lastSentAt", "createdAt", "updatedAt")
SELECT
    'default_promo',
    'Promosi KawanNugas — Bantuan Akademik Padang & Sumbar',
    "message",
    "ctaUrl",
    'groups',
    NULL,
    NULL,
    true,
    0,
    NULL,
    CURRENT_TIMESTAMP,
    CURRENT_TIMESTAMP
FROM "BotPromo"
WHERE "id" = 'default'
ON CONFLICT ("id") DO NOTHING;
