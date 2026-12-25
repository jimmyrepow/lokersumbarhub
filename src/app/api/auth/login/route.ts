import { fail, getClientIp, handleError, ok, rateLimit, readJson } from "@/lib/api";
import { verifyPassword } from "@/lib/auth-crypto";
import { getPublicUser, setSessionCookie, touchLastLogin } from "@/lib/auth";
import { getDb, preloadDb } from "@/lib/db";
import { loginSchema } from "@/lib/validations";

export async function POST(request: Request) {
  try {
    if (!rateLimit(`login:${getClientIp(request)}`, 15, 60000)) {
      return fail("Terlalu banyak percobaan masuk. Tunggu satu menit sebelum mencoba lagi.", 429);
    }
    const { email, password } = loginSchema.parse(await readJson(request));
    await preloadDb();
    const user = getDb().users.find((u) => u.email.toLowerCase() === email);
    if (!user || !verifyPassword(password, user.passwordHash)) {
      return fail("Email atau kata sandi tidak sesuai.", 401);
    }
    if (user.status !== "active") {
      return fail("Akun Anda sedang ditangguhkan. Hubungi administrator untuk informasi lebih lanjut.", 403);
    }
    await setSessionCookie(user);
    touchLastLogin(user.id);
    return ok({ user: getPublicUser(user) });
  } catch (error) {
    return handleError(error);
  }
}
