-- CreateTable
CREATE TABLE "BotPromo" (
    "id" TEXT NOT NULL DEFAULT 'default',
    "message" TEXT NOT NULL,
    "ctaUrl" TEXT,
    "enabled" BOOLEAN NOT NULL DEFAULT true,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "BotPromo_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "BotSubscriber" (
    "chatId" TEXT NOT NULL,
    "firstName" TEXT,
    "username" TEXT,
    "type" TEXT NOT NULL DEFAULT 'private',
    "lastSeenAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "BotSubscriber_pkey" PRIMARY KEY ("chatId")
);

-- CreateIndex
CREATE INDEX "BotSubscriber_lastSeenAt_idx" ON "BotSubscriber"("lastSeenAt");
