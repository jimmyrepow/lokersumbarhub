import { randomInt } from "node:crypto";
import type { Prisma } from "@prisma/client";
import { AuthError } from "./auth";
import { hashPassword, verifyPassword } from "./auth-crypto";
import { prisma } from "./prisma";
import { resolveTelegramTarget, sendTelegramOtp } from "./loker-telegram";

export type OtpPurpose = "REGISTER" | "LOGIN";
const OTP_TTL_MS = 5 * 60 * 1000;
const RESEND_COOLDOWN_MS = 60 * 1000;
const WINDOW_MS = 10 * 60 * 1000;

export type IssueOtpInput = {
  telegramInput: string;
  purpose: OtpPurpose;
  payload?: Record<string, unknown>;
  ip?: string;
  fullName?: string;
};

export async function issueOtp(input: IssueOtpInput) {
  const target = await resolveTelegramTarget(input.telegramInput);
  const now = new Date();
  const recent = await prisma.lokerOtp.findMany({
    where: {
      telegramId: target.chatId,
      createdAt: { gte: new Date(now.getTime() - WINDOW_MS) },
    },
    orderBy: { createdAt: "desc" },
    select: { createdAt: true },
  });

  if (recent[0] && now.getTime() - recent[0].createdAt.getTime() < RESEND_COOLDOWN_MS) {
    throw new AuthError("Tunggu 1 menit sebelum meminta kode OTP baru.", 429);
  }
  if (recent.length >= 8) {
    throw new AuthError("Terlalu banyak permintaan kode OTP. Coba lagi dalam 10 menit.", 429);
  }

  await prisma.lokerOtp.updateMany({
    where: { telegramId: target.chatId, purpose: input.purpose, consumedAt: null },
    data: { consumedAt: now },
  });
  prisma.lokerOtp
    .deleteMany({
      where: {
        OR: [
          { expiresAt: { lt: new Date(now.getTime() - 24 * 60 * 60 * 1000) } },
          { consumedAt: { lt: new Date(now.getTime() - 24 * 60 * 60 * 1000) } },
        ],
      },
    })
    .catch(() => undefined);

  const code = String(randomInt(100000, 1000000));
  const record = await prisma.lokerOtp.create({
    data: {
      telegramId: target.chatId,
      telegramChatId: target.chatId,
      purpose: input.purpose,
      codeHash: hashPassword(code),
      payload: (input.payload ?? undefined) as Prisma.InputJsonValue | undefined,
      expiresAt: new Date(now.getTime() + OTP_TTL_MS),
      ip: input.ip?.slice(0, 64) || null,
    },
  });

  try {
    await sendTelegramOtp(target.chatId, code, input.purpose, input.fullName);
  } catch (error) {
    await prisma.lokerOtp.delete({ where: { id: record.id } }).catch(() => undefined);
    throw error;
  }

  return {
    otpId: record.id,
    expiresAt: record.expiresAt,
    telegramChatId: target.chatId,
    telegramUsername: target.username,
  };
}

export async function consumeOtp(otpId: string, code: string, purpose: OtpPurpose) {
  const record = await prisma.lokerOtp.findUnique({ where: { id: otpId } });
  if (!record || record.purpose !== purpose || record.consumedAt) {
    throw new AuthError("Kode OTP tidak valid atau sudah digunakan.", 400);
  }
  if (record.expiresAt.getTime() < Date.now()) {
    throw new AuthError("Kode OTP sudah kedaluwarsa. Minta kode baru.", 400);
  }
  if (record.attempts >= record.maxAttempts) {
    throw new AuthError("Terlalu banyak percobaan kode OTP. Minta kode baru.", 429);
  }
  if (!/^\d{6}$/.test(code) || !verifyPassword(code, record.codeHash)) {
    await prisma.lokerOtp.update({
      where: { id: record.id },
      data: { attempts: { increment: 1 } },
    });
    throw new AuthError("Kode OTP tidak sesuai.", 400);
  }
  const claimed = await prisma.lokerOtp.updateMany({
    where: { id: record.id, consumedAt: null },
    data: { consumedAt: new Date() },
  });
  if (claimed.count !== 1) throw new AuthError("Kode OTP sudah digunakan.", 400);
  return record;
}

export async function releaseOtp(otpId: string) {
  await prisma.lokerOtp.updateMany({
    where: { id: otpId },
    data: { consumedAt: null },
  });
}
