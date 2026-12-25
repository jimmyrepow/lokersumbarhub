INSERT INTO "BotSetting" ("key", "value", "updatedAt")
VALUES ('BOT_PROFILE', 'tugaskawan', CURRENT_TIMESTAMP)
ON CONFLICT ("key") DO NOTHING;

INSERT INTO "BotSetting" ("key", "value", "updatedAt")
SELECT 'TUGASKAWAN_INSTAGRAM', "instagram", CURRENT_TIMESTAMP
FROM "BotProfileConfig"
WHERE "profile" = 'tugaskawan'
ON CONFLICT ("key") DO NOTHING;

INSERT INTO "BotSetting" ("key", "value", "updatedAt")
SELECT 'TUGASKAWAN_WHATSAPP', "whatsapp", CURRENT_TIMESTAMP
FROM "BotProfileConfig"
WHERE "profile" = 'tugaskawan'
ON CONFLICT ("key") DO NOTHING;

UPDATE "BotSetting" setting
SET "value" = profile."instagram", "updatedAt" = CURRENT_TIMESTAMP
FROM "BotProfileConfig" profile
WHERE setting."key" = 'TUGASKAWAN_INSTAGRAM'
  AND profile."profile" = 'tugaskawan'
  AND setting."value" ILIKE '%kawannugas.id%';

DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1
        FROM "BotSetting" setting
        JOIN "BotProfileConfig" profile ON profile."profile" = setting."value"
        WHERE setting."key" = 'BOT_PROFILE'
    ) THEN
        RAISE EXCEPTION 'BotSetting.BOT_PROFILE must reference a row in BotProfileConfig';
    END IF;
END
$$;

WITH active_profile AS (
    SELECT profile.*
    FROM "BotSetting" setting
    JOIN "BotProfileConfig" profile ON profile."profile" = setting."value"
    WHERE setting."key" = 'BOT_PROFILE'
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
    "instagramUrl" = CASE
        WHEN promo."instagramUrl" IS NULL OR promo."instagramUrl" ILIKE '%kawannugas.id%'
            THEN profile."instagramUrl"
        ELSE promo."instagramUrl"
    END,
    "whatsapp" = CASE
        WHEN promo."whatsapp" IS NULL OR regexp_replace(promo."whatsapp", '\D', '', 'g') = '083186076296'
            THEN profile."whatsapp"
        ELSE promo."whatsapp"
    END,
    "ctaUrl" = CASE
        WHEN promo."ctaUrl" ILIKE '%kawannugas.id%' THEN profile."instagramUrl"
        ELSE promo."ctaUrl"
    END,
    "updatedAt" = CURRENT_TIMESTAMP
FROM profile_channels profile
WHERE promo."id" = 'default'
  AND (
      promo."message" ILIKE '%KawanNugas%'
      OR promo."instagramUrl" ILIKE '%kawannugas.id%'
      OR promo."ctaUrl" ILIKE '%kawannugas.id%'
  );

WITH active_profile AS (
    SELECT profile.*
    FROM "BotSetting" setting
    JOIN "BotProfileConfig" profile ON profile."profile" = setting."value"
    WHERE setting."key" = 'BOT_PROFILE'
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
INSERT INTO "BotPromo" (
    "id",
    "message",
    "ctaUrl",
    "instagramUrl",
    "whatsapp",
    "enabled",
    "autoBroadcastEnabled",
    "autoBroadcastTime",
    "autoBroadcastLastDate",
    "autoBroadcastTemplateId",
    "updatedAt"
)
SELECT
    'default',
    profile."promo",
    profile."instagramUrl",
    profile."instagramUrl",
    profile."whatsapp",
    true,
    false,
    '12:00',
    NULL,
    NULL,
    CURRENT_TIMESTAMP
FROM profile_channels profile
ON CONFLICT ("id") DO NOTHING;

WITH active_profile AS (
    SELECT profile.*
    FROM "BotSetting" setting
    JOIN "BotProfileConfig" profile ON profile."profile" = setting."value"
    WHERE setting."key" = 'BOT_PROFILE'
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
WHERE broadcast."id" = 'default_promo'
  AND (
      broadcast."message" ILIKE '%KawanNugas%'
      OR broadcast."ctaUrl" ILIKE '%kawannugas.id%'
  );
