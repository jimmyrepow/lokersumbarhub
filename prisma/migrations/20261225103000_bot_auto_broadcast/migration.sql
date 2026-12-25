-- AlterTable
ALTER TABLE "BotPromo"
ADD COLUMN     "autoBroadcastEnabled" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN     "autoBroadcastTime" TEXT NOT NULL DEFAULT '12:00',
ADD COLUMN     "autoBroadcastLastDate" TEXT,
ADD COLUMN     "autoBroadcastTemplateId" TEXT;
