-- Pastikan promo/broadcast yang dipakai saat profil aktif "tugaskawan"
-- selalu memakai teks TugasKawan, bukan promo lowongan LokerSumbarHub / KawanNugas / joki.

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
WHERE profile."profile" = 'tugaskawan'
  AND (
      profile."promo" ILIKE '%LokerSumbarHub%'
      OR profile."promo" ILIKE '%lowongan kerja%'
      OR profile."promo" ILIKE '%KawanNugas%'
      OR profile."promo" ILIKE '%joki%'
      OR profile."instagram" ILIKE '%lokersumbarhub%'
      OR profile."instagram" ILIKE '%kawannugas.id%'
  );

WITH active_profile AS (
    SELECT profile.*
    FROM "BotSetting" setting
    JOIN "BotProfileConfig" profile ON profile."profile" = setting."value"
    WHERE setting."key" = 'BOT_PROFILE'
      AND setting."value" = 'tugaskawan'
),
profile_channels AS (
    SELECT
        profile.*,
        CASE
            WHEN profile."instagram" ~* '^https?://' THEN profile."instagram"
            ELSE 'https://www.instagram.com/' || regexp_replace(profile."instagram", '^@', '') || '/'
        END AS "instagramUrl"
    FROM active_profile profile
)
UPDATE "BotPromo" promo
SET
    "message" = profile."promo",
    "instagramUrl" = profile."instagramUrl",
    "ctaUrl" = profile."instagramUrl",
    "whatsapp" = profile."whatsapp",
    "updatedAt" = CURRENT_TIMESTAMP
FROM profile_channels profile
WHERE promo."id" = 'default'
  AND (
      promo."message" ILIKE '%LOKERSUMBARHUB BY SUMBARHUB%'
      OR promo."message" ILIKE '%Informasi Lowongan Kerja Sumatera Barat%'
      OR promo."message" ILIKE '%Cari lowongan kerja terbaru%'
      OR promo."message" ILIKE '%Fitur untuk Pencari Kerja%'
      OR promo."message" ILIKE '%Untuk Perusahaan%'
      OR promo."message" ILIKE '%Temukan peluang, bangun karier%'
      OR promo."message" ILIKE '%@lokersumbarhub%'
      OR promo."message" ILIKE '%sumbarhub.id/loker%'
      OR promo."message" ILIKE '%KawanNugas%'
      OR promo."message" ILIKE '%joki%'
      OR promo."instagramUrl" ILIKE '%lokersumbarhub%'
      OR promo."instagramUrl" ILIKE '%kawannugas.id%'
      OR promo."ctaUrl" ILIKE '%lokersumbarhub%'
      OR promo."ctaUrl" ILIKE '%kawannugas.id%'
  );

WITH active_profile AS (
    SELECT profile.*
    FROM "BotSetting" setting
    JOIN "BotProfileConfig" profile ON profile."profile" = setting."value"
    WHERE setting."key" = 'BOT_PROFILE'
      AND setting."value" = 'tugaskawan'
),
profile_channels AS (
    SELECT
        profile.*,
        CASE
            WHEN profile."instagram" ~* '^https?://' THEN profile."instagram"
            ELSE 'https://www.instagram.com/' || regexp_replace(profile."instagram", '^@', '') || '/'
        END AS "instagramUrl"
    FROM active_profile profile
)
UPDATE "BotBroadcast" broadcast
SET
    "title" = profile."shortBrand" || ' — Promosi website',
    "message" = profile."promo",
    "ctaUrl" = profile."instagramUrl",
    "updatedAt" = CURRENT_TIMESTAMP
FROM profile_channels profile
WHERE (
        broadcast."message" ILIKE '%LOKERSUMBARHUB BY SUMBARHUB%'
        OR broadcast."message" ILIKE '%Informasi Lowongan Kerja Sumatera Barat%'
        OR broadcast."message" ILIKE '%Cari lowongan kerja terbaru%'
        OR broadcast."message" ILIKE '%Fitur untuk Pencari Kerja%'
        OR broadcast."message" ILIKE '%Untuk Perusahaan%'
        OR broadcast."message" ILIKE '%Temukan peluang, bangun karier%'
        OR broadcast."message" ILIKE '%@lokersumbarhub%'
        OR broadcast."message" ILIKE '%sumbarhub.id/loker%'
        OR broadcast."message" ILIKE '%KawanNugas%'
        OR broadcast."message" ILIKE '%joki%'
        OR broadcast."ctaUrl" ILIKE '%lokersumbarhub%'
        OR broadcast."ctaUrl" ILIKE '%kawannugas.id%'
      );
