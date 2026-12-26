DO $$
DECLARE
    admin_account_id TEXT;
BEGIN
    SELECT "id"
    INTO admin_account_id
    FROM "LokerAccount"
    WHERE "roleCode" = 'admin' OR "telegramId" = '0'
    ORDER BY "createdAt" ASC
    LIMIT 1;

    IF EXISTS (
        SELECT 1
        FROM "LokerAccount"
        WHERE "telegramId" = '7798922950'
          AND "id" IS DISTINCT FROM admin_account_id
    ) THEN
        RAISE EXCEPTION 'Telegram ID 7798922950 sudah terhubung ke akun LokerAccount lain.';
    END IF;

    IF EXISTS (
        SELECT 1
        FROM "LokerAccount"
        WHERE "id" = 'usr-admin'
          AND "id" IS DISTINCT FROM admin_account_id
    ) THEN
        RAISE EXCEPTION 'ID akun usr-admin sudah digunakan oleh akun LokerAccount lain.';
    END IF;
END $$;

WITH admin_account AS (
    SELECT "id"
    FROM "LokerAccount"
    WHERE "roleCode" = 'admin' OR "telegramId" = '0'
    ORDER BY "createdAt" ASC
    LIMIT 1
)
UPDATE "LokerAccount" AS account
SET
    "id" = 'usr-admin',
    "telegramId" = '7798922950',
    "telegramChatId" = '7798922950',
    "telegramVerified" = TRUE,
    "updatedAt" = CURRENT_TIMESTAMP
FROM admin_account
WHERE account."id" = admin_account."id"
  AND (
      account."id" IS DISTINCT FROM 'usr-admin'
      OR account."telegramId" IS DISTINCT FROM '7798922950'
      OR account."telegramChatId" IS DISTINCT FROM '7798922950'
      OR account."telegramVerified" IS DISTINCT FROM TRUE
  );

UPDATE "LokerStore" AS store
SET
    "data" = jsonb_set(
        store."data",
        '{users}',
        (
            SELECT jsonb_agg(
                CASE
                    WHEN user_entry->>'id' = 'usr-admin' THEN
                        user_entry || jsonb_build_object(
                            'telegramId', '7798922950',
                            'telegramChatId', '7798922950',
                            'telegramVerified', TRUE
                        )
                    ELSE user_entry
                END
                ORDER BY ordinal
            )
            FROM jsonb_array_elements(
                CASE
                    WHEN jsonb_typeof(store."data"->'users') = 'array'
                        THEN store."data"->'users'
                    ELSE '[]'::jsonb
                END
            )
                WITH ORDINALITY AS users(user_entry, ordinal)
        ),
        FALSE
    ),
    "version" = store."version" + 1,
    "updatedAt" = CURRENT_TIMESTAMP
WHERE store."id" = 'default'
  AND jsonb_typeof(store."data"->'users') = 'array'
  AND EXISTS (
      SELECT 1
      FROM jsonb_array_elements(
          CASE
              WHEN jsonb_typeof(store."data"->'users') = 'array'
                  THEN store."data"->'users'
              ELSE '[]'::jsonb
          END
      ) AS users(user_entry)
      WHERE user_entry->>'id' = 'usr-admin'
        AND (
            user_entry->>'telegramId' IS DISTINCT FROM '7798922950'
            OR user_entry->>'telegramChatId' IS DISTINCT FROM '7798922950'
            OR user_entry->'telegramVerified' IS DISTINCT FROM 'true'::jsonb
        )
  );
