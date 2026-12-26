import { getClientIp, handleError, ok, rateLimit, readJson } from "@/lib/api";
import { AuthError } from "@/lib/auth";
import { findAccountByTelegram } from "@/lib/loker-accounts";
import { issueOtp } from "@/lib/loker-otp";
import { resolveTelegramTarget } from "@/lib/loker-telegram";
import { telegramLoginRequestSchema } from "@/lib/validations";

export async function POST(request: Request) {
  try {
    const ip = getClientIp(request);
    if (!rateLimit(`tg-login:${ip}`, 10, 60000)) {
      throw new AuthError("Terlalu banyak permintaan masuk. Tunggu satu menit.", 429);
    }
    const { telegramId } = telegramLoginRequestSchema.parse(await readJson(request));
    const target = await resolveTelegramTarget(telegramId);
    const account = await findAccountByTelegram(target.chatId);
    if (!account) {
      return ok({
        otpId: null,
        message: "ID Telegram belum terdaftar. Silakan daftar terlebih dahulu.",
        needsRegistration: true,
      });
    }
    if (account.status !== "ACTIVE") {
      throw new AuthError("Akun Anda sedang ditangguhkan. Hubungi administrator.", 403);
    }
    const result = await issueOtp({
      telegramInput: telegramId,
      purpose: "LOGIN",
      ip,
      fullName: account.fullName,
      payload: { accountId: account.id },
    });
    return ok({
      otpId: result.otpId,
      expiresAt: result.expiresAt,
      telegramChatId: result.telegramChatId,
      needsRegistration: false,
      message: "Kode OTP masuk telah dikirim ke Telegram Anda.",
    });
  } catch (error) {
    return handleError(error);
  }
}
