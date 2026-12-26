import { fail, getClientIp, handleError, ok, rateLimit, readJson } from "@/lib/api";
import { assertRegistrationAvailable, getPublicRole } from "@/lib/loker-accounts";
import { issueOtp } from "@/lib/loker-otp";
import { normalizePhone, resolveTelegramTarget } from "@/lib/loker-telegram";
import { registerTelegramSchema } from "@/lib/validations";

export async function POST(request: Request) {
  try {
    const ip = getClientIp(request);
    if (!rateLimit(`register:${ip}`, 10, 60000)) {
      return fail("Terlalu banyak percobaan pendaftaran. Tunggu satu menit sebelum mencoba lagi.", 429);
    }
    const input = registerTelegramSchema.parse(await readJson(request));
    await getPublicRole(input.roleCode);
    const phone = normalizePhone(input.phone);
    const target = await resolveTelegramTarget(input.telegramId);
    await assertRegistrationAvailable(target.chatId, phone);

    const result = await issueOtp({
      telegramInput: input.telegramId,
      purpose: "REGISTER",
      fullName: input.fullName,
      ip,
      payload: {
        fullName: input.fullName,
        phone,
        roleCode: input.roleCode,
      },
    });

    return ok({
      otpId: result.otpId,
      expiresAt: result.expiresAt,
      telegramChatId: result.telegramChatId,
      telegramUsername: result.telegramUsername,
      message: "Kode OTP telah dikirim ke Telegram Anda. Masukkan 6 angka kode untuk menyelesaikan pendaftaran.",
    });
  } catch (error) {
    return handleError(error);
  }
}
