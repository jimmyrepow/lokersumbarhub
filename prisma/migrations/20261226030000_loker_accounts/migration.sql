-- CreateEnum
CREATE TYPE "LokerAccountStatus" AS ENUM ('ACTIVE', 'PENDING', 'SUSPENDED');

-- CreateEnum
CREATE TYPE "LokerOtpPurpose" AS ENUM ('REGISTER', 'LOGIN');

-- CreateTable
CREATE TABLE "LokerRole" (
    "code" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "description" TEXT,
    "appRole" TEXT NOT NULL DEFAULT 'job_seeker',
    "homePath" TEXT NOT NULL DEFAULT '/dashboard',
    "isPublic" BOOLEAN NOT NULL DEFAULT true,
    "active" BOOLEAN NOT NULL DEFAULT true,
    "sortOrder" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "LokerRole_pkey" PRIMARY KEY ("code")
);

-- CreateTable
CREATE TABLE "LokerAccount" (
    "id" TEXT NOT NULL,
    "fullName" TEXT NOT NULL,
    "phone" TEXT NOT NULL,
    "telegramId" TEXT NOT NULL,
    "telegramChatId" TEXT,
    "telegramUsername" TEXT,
    "email" TEXT,
    "passwordHash" TEXT,
    "roleCode" TEXT NOT NULL DEFAULT 'job_seeker',
    "status" "LokerAccountStatus" NOT NULL DEFAULT 'ACTIVE',
    "telegramVerified" BOOLEAN NOT NULL DEFAULT true,
    "sessionVersion" INTEGER NOT NULL DEFAULT 0,
    "lastLoginAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "LokerAccount_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "LokerOtp" (
    "id" TEXT NOT NULL,
    "telegramId" TEXT NOT NULL,
    "telegramChatId" TEXT NOT NULL,
    "purpose" "LokerOtpPurpose" NOT NULL,
    "codeHash" TEXT NOT NULL,
    "payload" JSONB,
    "expiresAt" TIMESTAMP(3) NOT NULL,
    "attempts" INTEGER NOT NULL DEFAULT 0,
    "maxAttempts" INTEGER NOT NULL DEFAULT 5,
    "consumedAt" TIMESTAMP(3),
    "ip" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "LokerOtp_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "LokerRole_active_sortOrder_idx" ON "LokerRole"("active", "sortOrder");

-- CreateIndex
CREATE UNIQUE INDEX "LokerAccount_phone_key" ON "LokerAccount"("phone");

-- CreateIndex
CREATE UNIQUE INDEX "LokerAccount_telegramId_key" ON "LokerAccount"("telegramId");

-- CreateIndex
CREATE UNIQUE INDEX "LokerAccount_email_key" ON "LokerAccount"("email");

-- CreateIndex
CREATE INDEX "LokerAccount_roleCode_idx" ON "LokerAccount"("roleCode");

-- CreateIndex
CREATE INDEX "LokerAccount_status_idx" ON "LokerAccount"("status");

-- CreateIndex
CREATE INDEX "LokerOtp_telegramId_purpose_createdAt_idx" ON "LokerOtp"("telegramId", "purpose", "createdAt");

-- CreateIndex
CREATE INDEX "LokerOtp_expiresAt_idx" ON "LokerOtp"("expiresAt");

-- AddForeignKey
ALTER TABLE "LokerAccount" ADD CONSTRAINT "LokerAccount_roleCode_fkey" FOREIGN KEY ("roleCode") REFERENCES "LokerRole"("code") ON DELETE RESTRICT ON UPDATE CASCADE;

-- Seed roles
INSERT INTO "LokerRole" ("code", "name", "description", "appRole", "homePath", "isPublic", "active", "sortOrder", "updatedAt") VALUES
('job_seeker', 'Pencari Kerja', 'Mencari lowongan kerja dan mengelola lamaran di LokerSumbarHub.', 'job_seeker', '/dashboard', true, true, 1, NOW()),
('employer', 'Perusahaan', 'Mengelola profil perusahaan dan mempublikasikan lowongan kerja.', 'employer', '/employer', true, true, 2, NOW()),
('pic', 'PIC (Team Maintenance)', 'Penanggung jawab lapangan / Point of Contact yang dapat dihubungi tim.', 'job_seeker', '/dashboard', true, true, 3, NOW()),
('leader', 'Leader (Team Maintenance)', 'Pemimpin tim maintenance yang mengoordinasikan PIC dan anggota.', 'job_seeker', '/dashboard', true, true, 4, NOW()),
('admin', 'Administrator', 'Pengelola penuh platform LokerSumbarHub.', 'admin', '/admin', false, true, 99, NOW())
ON CONFLICT ("code") DO NOTHING;
