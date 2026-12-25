import { handleError, ok, readJson } from "@/lib/api";
import { requireUser } from "@/lib/auth";
import { getDb, mutateDb } from "@/lib/db";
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
    await mutateDb((db) => {
      const existing = db.profiles.find((p) => p.userId === user.id);
      if (existing) {
        Object.assign(existing, data, { updatedAt: new Date().toISOString() });
      } else {
        db.profiles.push({ ...data, userId: user.id, updatedAt: new Date().toISOString() });
      }
    });
    return ok({ message: "Profil berhasil disimpan." });
  } catch (error) {
    return handleError(error);
  }
}
