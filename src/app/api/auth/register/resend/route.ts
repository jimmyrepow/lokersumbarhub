import { z } from "zod";
import { getClientIp, handleError, ok, rateLimit, readJson } from "@/lib/api";
import { AuthError } from "@/lib/auth";
import { assertRegistrationAvailable, getPublicRole } from "@/lib/loker-accounts";
import { issueOtp } from "@/lib/loker-otp";
import { normalizePhone } from "@/lib/loker-telegram";
import { prisma } from "@/lib/prisma";

const resendSchema = z.object({ otpId: z.string().trim().min(8) });

export async function POST(request: Request) {
  try {
    const ip = getClientIp(request);
    if (!rateLimit(`otp-resend:${ip}`, 10, 60000)) {
      throw new AuthError("Terlalu banyak permintaan kode baru. Tunggu satu menit.", 429);
    }
    const { otpId } = resendSchema.parse(await readJson(request));
    const previous = await prisma.lokerOtp.findUnique({ where: { id: otpId } });
    if (!previous || previous.purpose !== "REGISTER" || previous.consumedAt) {
      throw new AuthError("Sesi OTP tidak valid atau sudah selesai. Mulai pendaftaran ulang.", 400);
    }
    const payload = (previous.payload || {}) as { fullName?: string; phone?: string; roleCode?: string };
    if (!payload.fullName || !payload.phone || !payload.roleCode) {
      throw new AuthError("Data pendaftaran tidak lengkap. Mulai pendaftaran ulang.", 400);
    }
    await getPublicRole(payload.roleCode);
    const phone = normalizePhone(payload.phone);
    await assertRegistrationAvailable(previous.telegramId, phone);
    const result = await issueOtp({
      telegramInput: previous.telegramId,
      purpose: "REGISTER",
      fullName: payload.fullName,
      ip,
      payload: { ...payload, phone },
    });
    return ok({
      otpId: result.otpId,
      expiresAt: result.expiresAt,
      message: "Kode OTP baru telah dikirim ke Telegram Anda.",
    });
  } catch (error) {
    return handleError(error);
  }
}
