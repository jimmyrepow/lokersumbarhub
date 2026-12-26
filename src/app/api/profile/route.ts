import { handleError, ok, readJson } from "@/lib/api";
import { AuthError, requireUser } from "@/lib/auth";
import { getDb, mutateDb } from "@/lib/db";
import { normalizePhone } from "@/lib/loker-telegram";
import { prisma } from "@/lib/prisma";
import { profileSchema } from "@/lib/validations";

export async function GET() {
  try {
    const user = await requireUser(["job_seeker"]);
    const profile = getDb().profiles.find((p) => p.userId === user.id);
    return ok(profile ?? null);
  } catch (error) {
    return handleError(error);
  }
}

export async function PUT(request: Request) {
  try {
    const user = await requireUser(["job_seeker"]);
    const data = profileSchema.parse(await readJson(request));
    const now = new Date().toISOString();
    const phone = data.phone ? normalizePhone(data.phone) : undefined;
    if (phone) {
      const conflict = await prisma.lokerAccount.findFirst({
        where: { phone, NOT: { id: user.id } },
        select: { id: true },
      });
      if (conflict) throw new AuthError("Nomor HP / Telepon sudah digunakan akun lain.", 409);
    }
    await mutateDb((db) => {
      const existing = db.profiles.find((p) => p.userId === user.id);
      if (existing) {
        Object.assign(existing, data, { updatedAt: now });
      } else {
        db.profiles.push({ ...data, userId: user.id, updatedAt: now });
      }
      const account = db.users.find((u) => u.id === user.id);
      if (account) {
        if (data.fullName) account.fullName = data.fullName;
        if (phone) account.phone = phone;
        account.updatedAt = now;
      }
    });
    await prisma.lokerAccount.updateMany({
      where: { id: user.id },
      data: {
        ...(data.fullName ? { fullName: data.fullName } : {}),
        ...(phone ? { phone } : {}),
      },
    });
    return ok({ message: "Profil berhasil disimpan." });
  } catch (error) {
    return handleError(error);
  }
}
