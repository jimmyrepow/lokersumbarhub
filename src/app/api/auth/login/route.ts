import { fail, getClientIp, handleError, ok, rateLimit, readJson } from "@/lib/api";
import { findPrimaryAdminAccount } from "@/lib/admin-password";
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

    let passwordHash = user?.passwordHash || "";
    if (user?.role === "admin" || user?.roleCode === "admin") {
      const adminAccount = await findPrimaryAdminAccount();
      if (adminAccount?.status !== "ACTIVE") {
        return fail("Akun admin tidak aktif. Hubungi administrator untuk informasi lebih lanjut.", 403);
      }
      if (adminAccount?.passwordHash) passwordHash = adminAccount.passwordHash;
    }

    if (!passwordHash) {
      return fail("Akun ini menggunakan OTP Telegram. Silakan pilih 'Masuk dengan Telegram'.", 400);
    }
    if (!user || !verifyPassword(password, passwordHash)) {
      return fail("Username atau kata sandi tidak sesuai.", 401);
    }
    if (user.status !== "active") {
      return fail("Akun Anda sedang ditangguhkan. Hubungi administrator untuk informasi lebih lanjut.", 403);
    }
    await setSessionCookie(user);
    await touchLastLogin(user.id);
    return ok({ user: getPublicUser(user) });
  } catch (error) {
    return handleError(error);
  }
}
