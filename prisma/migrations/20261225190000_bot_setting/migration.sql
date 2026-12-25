CREATE TABLE IF NOT EXISTS "BotSetting" (
    "key" TEXT NOT NULL,
    "value" TEXT NOT NULL,
    "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "BotSetting_pkey" PRIMARY KEY ("key")
);

INSERT INTO "BotSetting" ("key", "value", "updatedAt") VALUES
('BOT_PROFILE', 'tugaskawan', NOW())
ON CONFLICT ("key") DO NOTHING;
