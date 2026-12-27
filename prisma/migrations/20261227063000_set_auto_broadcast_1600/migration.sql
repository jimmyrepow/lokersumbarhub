-- Siaran promo otomatis TugasKawan: 1x sehari jam 16:00 WIB (bisa diubah dari web/DB).
ALTER TABLE "BotPromo" ALTER COLUMN "autoBroadcastTime" SET DEFAULT '16:00';

UPDATE "BotPromo"
SET
    "autoBroadcastEnabled" = true,
    "autoBroadcastTime" = '16:00',
    "updatedAt" = CURRENT_TIMESTAMP
WHERE "id" = 'default';
