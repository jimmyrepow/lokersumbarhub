import { fail, getClientIp, handleError, ok, rateLimit, readJson } from "@/lib/api";
import { getPublicUser, setSessionCookie } from "@/lib/auth";
import { resolveLoginUserByTelegram, touchAccountLogin } from "@/lib/loker-accounts";
import { consumeOtp } from "@/lib/loker-otp";
import { otpVerifySchema } from "@/lib/validations";

export async function POST(request: Request) {
  try {
    const ip = getClientIp(request);
    if (!rateLimit(`otp-login:${ip}`, 20, 60000)) {
      return fail("Terlalu banyak percobaan masuk. Tunggu satu menit.", 429);
    }
    const { otpId, code } = otpVerifySchema.parse(await readJson(request));
    const record = await consumeOtp(otpId, code, "LOGIN");
    const user = await resolveLoginUserByTelegram(record.telegramId);
    if (!user) {
      return fail("Akun Telegram ini belum terdaftar. Silakan daftar terlebih dahulu.", 404);
    }
    await setSessionCookie(user);
    await touchAccountLogin(record.telegramId, user.id);
    return ok({
      user: getPublicUser(user),
      redirect: user.role === "admin" ? "/admin" : user.role === "employer" ? "/employer" : "/dashboard",
      message: `Selamat datang kembali, ${user.fullName || user.username || user.email}.`,
    });
  } catch (error) {
    return handleError(error);
  }
}
