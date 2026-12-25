CREATE TABLE IF NOT EXISTS "LokerStore" (
    "id" TEXT NOT NULL,
    "data" JSONB NOT NULL,
    "version" INTEGER NOT NULL DEFAULT 0,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    CONSTRAINT "LokerStore_pkey" PRIMARY KEY ("id")
);
