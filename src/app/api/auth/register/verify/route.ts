import { fail, getClientIp, handleError, ok, rateLimit, readJson } from "@/lib/api";
import { getPublicUser, setSessionCookie } from "@/lib/auth";
import { assertRegistrationAvailable, registerAccountFromPayload, touchAccountLogin } from "@/lib/loker-accounts";
import { consumeOtp, releaseOtp } from "@/lib/loker-otp";
import { normalizePhone } from "@/lib/loker-telegram";
import { otpVerifySchema } from "@/lib/validations";

type OtpPayload = {
  fullName?: string;
  phone?: string;
  roleCode?: string;
  telegramChatId?: string;
  telegramUsername?: string | null;
};

export async function POST(request: Request) {
  try {
    const ip = getClientIp(request);
    if (!rateLimit(`otp-verify:${ip}`, 20, 60000)) {
      return fail("Terlalu banyak percobaan verifikasi. Tunggu satu menit.", 429);
    }
    const { otpId, code } = otpVerifySchema.parse(await readJson(request));
    const record = await consumeOtp(otpId, code, "REGISTER");
    const payload = (record.payload || {}) as OtpPayload;
    if (!payload.fullName || !payload.phone || !payload.roleCode) {
      await releaseOtp(otpId);
      return fail("Data pendaftaran tidak lengkap. Mulai pendaftaran ulang.", 400);
    }

    let user;
    try {
      await assertRegistrationAvailable(record.telegramId, normalizePhone(payload.phone));
      user = await registerAccountFromPayload({
        fullName: payload.fullName,
        phone: payload.phone,
        telegramId: record.telegramId,
        telegramChatId: payload.telegramChatId || record.telegramChatId,
        telegramUsername: payload.telegramUsername ?? null,
        roleCode: payload.roleCode,
      });
    } catch (error) {
      await releaseOtp(otpId);
      throw error;
    }

    await setSessionCookie(user);
    await touchAccountLogin(record.telegramId, user.id).catch(() => undefined);
    return ok({
      user: getPublicUser(user),
      redirect: user.role === "admin" ? "/admin" : user.role === "employer" ? "/employer" : "/dashboard",
      message: "Pendaftaran berhasil. Akun Anda telah diverifikasi melalui Telegram.",
    });
  } catch (error) {
    return handleError(error);
  }
}
