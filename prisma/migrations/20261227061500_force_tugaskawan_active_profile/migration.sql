-- Profil aktif bot wajib "tugaskawan"; seluruh promo/broadcast yang dikirim bot
-- diselaraskan ke teks & kanal TugasKawan, tanpa promo LokerSumbarHub.

INSERT INTO "BotSetting" ("key", "value", "updatedAt")
VALUES ('BOT_PROFILE', 'tugaskawan', CURRENT_TIMESTAMP)
ON CONFLICT ("key") DO UPDATE SET
    "value" = 'tugaskawan',
    "updatedAt" = CURRENT_TIMESTAMP;

UPDATE "BotProfileConfig" profile
SET
    "brand" = 'TugasKawan by SUMBARHUB',
    "shortBrand" = 'TugasKawan',
    "path" = '/tugaskawan',
    "instagram" = 'tugaskawan.id',
    "whatsapp" = '6283186076296',
    "promo" = $$📚 TUGASKAWAN BY SUMBARHUB — Pendampingan Akademik & Layanan Kreatif 📍 Padang & Sumatera Barat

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

🕖 OPEN : 07.00 - 23.00 WIB$$,
    "updatedAt" = CURRENT_TIMESTAMP
WHERE profile."profile" = 'tugaskawan';

WITH tugaskawan AS (
    SELECT
        profile.*,
        CASE
            WHEN profile."instagram" ~* '^https?://' THEN profile."instagram"
            ELSE 'https://www.instagram.com/' || regexp_replace(profile."instagram", '^@', '') || '/'
        END AS "instagramUrl"
    FROM "BotProfileConfig" profile
    WHERE profile."profile" = 'tugaskawan'
)
UPDATE "BotPromo" promo
SET
    "message" = tugaskawan."promo",
    "instagramUrl" = tugaskawan."instagramUrl",
    "ctaUrl" = tugaskawan."instagramUrl",
    "whatsapp" = tugaskawan."whatsapp",
    "updatedAt" = CURRENT_TIMESTAMP
FROM tugaskawan
WHERE promo."id" = 'default';

WITH tugaskawan AS (
    SELECT
        profile.*,
        CASE
            WHEN profile."instagram" ~* '^https?://' THEN profile."instagram"
            ELSE 'https://www.instagram.com/' || regexp_replace(profile."instagram", '^@', '') || '/'
        END AS "instagramUrl"
    FROM "BotProfileConfig" profile
    WHERE profile."profile" = 'tugaskawan'
)
UPDATE "BotBroadcast" broadcast
SET
    "title" = tugaskawan."shortBrand" || ' — Promosi website',
    "message" = tugaskawan."promo",
    "ctaUrl" = tugaskawan."instagramUrl",
    "updatedAt" = CURRENT_TIMESTAMP
FROM tugaskawan;
