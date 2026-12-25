-- CreateTable
CREATE TABLE "BotBroadcast" (
    "id" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "message" TEXT NOT NULL,
    "ctaUrl" TEXT,
    "scope" TEXT NOT NULL DEFAULT 'all',
    "targetChatId" TEXT,
    "targetThreadId" INTEGER,
    "enabled" BOOLEAN NOT NULL DEFAULT true,
    "sentCount" INTEGER NOT NULL DEFAULT 0,
    "lastSentAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "BotBroadcast_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "BotBroadcast_updatedAt_idx" ON "BotBroadcast"("updatedAt");

-- AlterTable
ALTER TABLE "BotAdmin"
    ADD COLUMN "id" TEXT,
    ADD COLUMN "username" TEXT,
    ADD COLUMN "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP;

UPDATE "BotAdmin" SET "id" = 'adm_' || "chatId" WHERE "id" IS NULL;

ALTER TABLE "BotAdmin" ALTER COLUMN "id" SET NOT NULL;
ALTER TABLE "BotAdmin" DROP CONSTRAINT "BotAdmin_pkey";
ALTER TABLE "BotAdmin" ADD CONSTRAINT "BotAdmin_pkey" PRIMARY KEY ("id");
CREATE UNIQUE INDEX "BotAdmin_chatId_key" ON "BotAdmin"("chatId");
CREATE UNIQUE INDEX "BotAdmin_username_key" ON "BotAdmin"("username");

-- AlterTable
ALTER TABLE "BotSubscriber"
    ADD COLUMN "id" TEXT,
    ADD COLUMN "key" TEXT,
    ADD COLUMN "messageThreadId" INTEGER,
    ADD COLUMN "isTopic" BOOLEAN NOT NULL DEFAULT false,
    ADD COLUMN "chatTitle" TEXT;

UPDATE "BotSubscriber" SET "id" = 'sub_' || "chatId", "key" = "chatId" || ':0' WHERE "id" IS NULL;

ALTER TABLE "BotSubscriber" ALTER COLUMN "id" SET NOT NULL;
ALTER TABLE "BotSubscriber" ALTER COLUMN "key" SET NOT NULL;
ALTER TABLE "BotSubscriber" DROP CONSTRAINT "BotSubscriber_pkey";
ALTER TABLE "BotSubscriber" ADD CONSTRAINT "BotSubscriber_pkey" PRIMARY KEY ("id");
CREATE UNIQUE INDEX "BotSubscriber_key_key" ON "BotSubscriber"("key");
CREATE INDEX "BotSubscriber_chatId_idx" ON "BotSubscriber"("chatId");
CREATE INDEX "BotSubscriber_isTopic_idx" ON "BotSubscriber"("isTopic");
