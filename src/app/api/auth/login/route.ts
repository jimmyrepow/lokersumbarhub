import { fail, getClientIp, handleError, ok, rateLimit, readJson } from "@/lib/api";
import { verifyPassword } from "@/lib/auth-crypto";
import { getPublicUser, setSessionCookie, touchLastLogin } from "@/lib/auth";
import { getDb, mutateDb, preloadDb } from "@/lib/db";
import { prisma } from "@/lib/prisma";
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
    const dbAccount = await prisma.lokerAccount.findFirst({
      where: { OR: [{ roleCode: "admin" }, { telegramId: "0" }] },
      select: { id: true, passwordHash: true },
    });
    if (dbAccount?.passwordHash && (!user || user.id === dbAccount.id || user.role === "admin")) {
      passwordHash = dbAccount.passwordHash;
      if (user && user.passwordHash !== dbAccount.passwordHash) {
        await mutateDb((db) => {
          const target = db.users.find((u) => u.id === user.id);
          if (target) target.passwordHash = dbAccount.passwordHash!;
        });
      }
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
    touchLastLogin(user.id);
    return ok({ user: getPublicUser(user) });
  } catch (error) {
    return handleError(error);
  }
}
