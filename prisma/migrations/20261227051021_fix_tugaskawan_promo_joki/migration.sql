-- Fokus pesan broadcast/promo hanya pada TugasKawan, bukan LokerSumbarHub/joki.
-- Bersihkan pesan lama yang masih menyebut "joki" atau brand lama "KawanNugas".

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
    "whatsapp" = profile."whatsapp",
    "ctaUrl" = profile."instagramUrl",
    "updatedAt" = CURRENT_TIMESTAMP
FROM profile_channels profile
WHERE promo."id" = 'default'
  AND (
      promo."message" ILIKE '%joki%'
      OR promo."message" ILIKE '%KawanNugas%'
      OR promo."instagramUrl" ILIKE '%kawannugas.id%'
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
        broadcast."message" ILIKE '%joki%'
        OR broadcast."message" ILIKE '%KawanNugas%'
        OR broadcast."ctaUrl" ILIKE '%kawannugas.id%'
      )
  AND EXISTS (SELECT 1 FROM "BotSetting" s WHERE s."key" = 'BOT_PROFILE' AND s."value" = 'tugaskawan');