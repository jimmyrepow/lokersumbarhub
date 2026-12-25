import { fail, handleError, ok, readJson } from "@/lib/api";
import { mutateDb } from "@/lib/db";
import { z } from "zod";

export async function POST(request: Request) {
  try {
    const { token } = z.object({ token: z.string().min(10) }).parse(await readJson(request));
    let verified = false;
    await mutateDb((db) => {
      const user = db.users.find((u) => u.verificationToken === token);
      if (!user) return;
      user.emailVerified = true;
      user.verificationToken = null;
      user.updatedAt = new Date().toISOString();
      verified = true;
    });
    if (!verified) return fail("Token verifikasi tidak valid atau sudah digunakan.", 400);
    return ok({ message: "Email berhasil diverifikasi." });
  } catch (error) {
    return handleError(error);
  }
}

export async function GET(request: Request) {
  const token = new URL(request.url).searchParams.get("token");
  if (!token) return fail("Token verifikasi tidak ditemukan.", 400);
  let verified = false;
  await mutateDb((db) => {
    const user = db.users.find((u) => u.verificationToken === token);
    if (!user) return;
    user.emailVerified = true;
    user.verificationToken = null;
    user.updatedAt = new Date().toISOString();
    verified = true;
  });
  return ok({ verified, message: verified ? "Email berhasil diverifikasi." : "Token tidak valid atau sudah digunakan." });
}
