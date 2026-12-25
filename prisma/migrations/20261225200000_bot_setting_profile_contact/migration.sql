INSERT INTO "BotSetting" ("key", "value", "updatedAt") VALUES
('BOT_PROFILE', 'tugaskawan', NOW()),
('TUGASKAWAN_INSTAGRAM', 'tugaskawan.id', NOW()),
('TUGASKAWAN_WHATSAPP', '6283186076296', NOW())
ON CONFLICT ("key") DO UPDATE SET
  "value" = EXCLUDED."value",
  "updatedAt" = NOW();
