import { fail, getClientIp, handleError, ok, rateLimit, readJson } from "@/lib/api";
import { getCurrentUser } from "@/lib/auth";
import { hashPassword, verifyPassword } from "@/lib/auth-crypto";
import { mutateDb } from "@/lib/db";
import { z } from "zod";

const schema = z
  .object({
    currentPassword: z.string().min(1, "Kata sandi saat ini wajib diisi"),
    newPassword: z.string().min(8, "Kata sandi baru minimal 8 karakter").max(72),
    confirmPassword: z.string(),
  })
  .refine((d) => d.newPassword === d.confirmPassword, { message: "Konfirmasi kata sandi tidak cocok", path: ["confirmPassword"] });

export async function POST(request: Request) {
  try {
    const user = await getCurrentUser();
    if (!user) return fail("Silakan masuk terlebih dahulu.", 401);
    if (!rateLimit(`password:${user.id}:${getClientIp(request)}`, 5, 60000)) {
      return fail("Terlalu banyak percobaan. Coba lagi nanti.", 429);
    }
    const data = schema.parse(await readJson(request));
    if (!verifyPassword(data.currentPassword, user.passwordHash)) return fail("Kata sandi saat ini tidak sesuai.", 400);

    await mutateDb((db) => {
      const target = db.users.find((u) => u.id === user.id);
      if (!target) return;
      target.passwordHash = hashPassword(data.newPassword);
      target.sessionVersion = (target.sessionVersion ?? 0) + 1;
      target.updatedAt = new Date().toISOString();
    });
    return ok({ message: "Kata sandi berhasil diperbarui." });
  } catch (error) {
    return handleError(error);
  }
}
