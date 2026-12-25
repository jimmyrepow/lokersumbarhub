import { fail, getClientIp, handleError, ok, rateLimit, readJson } from "@/lib/api";
import { generateToken } from "@/lib/auth-crypto";
import { mutateDb } from "@/lib/db";
import { z } from "zod";

export async function POST(request: Request) {
  try {
    if (!rateLimit(`forgot:${getClientIp(request)}`, 5, 60000)) return fail("Terlalu banyak permintaan. Coba lagi nanti.", 429);
    const { email } = z.object({ email: z.string().email().toLowerCase() }).parse(await readJson(request));
    const token = generateToken(20);
    const expires = new Date(Date.now() + 3600000).toISOString();
    let found = false;
    await mutateDb((db) => {
      const user = db.users.find((u) => u.email === email);
      if (!user) return;
      found = true;
      user.resetToken = token;
      user.resetTokenExpires = expires;
      user.updatedAt = new Date().toISOString();
      db.notifications.unshift({
        id: `ntf-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        userId: user.id,
        title: "Permintaan atur ulang kata sandi",
        message: "Gunakan tautan reset password yang berlaku selama 1 jam.",
        type: "system",
        link: `/reset-password?token=${token}`,
        read: false,
        createdAt: new Date().toISOString(),
      });
    });
    return ok({ message: "Jika email terdaftar, tautan atur ulang kata sandi telah dikirim.", resetUrl: found ? `/reset-password?token=${token}` : undefined });
  } catch (error) {
    return handleError(error);
  }
}
