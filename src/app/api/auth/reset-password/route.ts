import { fail, handleError, ok, readJson } from "@/lib/api";
import { hashPassword } from "@/lib/auth-crypto";
import { mutateDb } from "@/lib/db";
import { z } from "zod";

const schema = z
  .object({
    token: z.string().min(10),
    password: z.string().min(8, "Kata sandi minimal 8 karakter"),
    confirmPassword: z.string(),
  })
  .refine((d) => d.password === d.confirmPassword, { message: "Konfirmasi kata sandi tidak cocok", path: ["confirmPassword"] });

export async function POST(request: Request) {
  try {
    const data = schema.parse(await readJson(request));
    let updated = false;
    await mutateDb((db) => {
      const user = db.users.find((u) => u.resetToken === data.token);
      if (!user || !user.resetTokenExpires || new Date(user.resetTokenExpires).getTime() < Date.now()) return;
      user.passwordHash = hashPassword(data.password);
      user.resetToken = null;
      user.resetTokenExpires = null;
      user.updatedAt = new Date().toISOString();
      updated = true;
    });
    if (!updated) return fail("Tautan atur ulang tidak valid atau sudah kedaluwarsa.", 400);
    return ok({ message: "Kata sandi berhasil diperbarui. Silakan masuk dengan kata sandi baru." });
  } catch (error) {
    return handleError(error);
  }
}
