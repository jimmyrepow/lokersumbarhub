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
    const { username, password } = loginSchema.parse(await readJson(request));
    await preloadDb();
    const user = getDb().users.find((u) => {
      const name = (u.username || "").toLowerCase();
      const email = u.email.toLowerCase();
      return name === username || email === username;
    });
    if (!user || !verifyPassword(password, user.passwordHash)) {
      return fail("Username atau kata sandi tidak sesuai.", 401);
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
