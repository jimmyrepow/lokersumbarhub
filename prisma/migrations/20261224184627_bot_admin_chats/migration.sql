-- CreateTable
CREATE TABLE "BotAdmin" (
    "chatId" TEXT NOT NULL,
    "label" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "BotAdmin_pkey" PRIMARY KEY ("chatId")
);
