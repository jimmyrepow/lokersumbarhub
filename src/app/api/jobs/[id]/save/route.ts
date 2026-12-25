import { fail, handleError, ok } from "@/lib/api";
import { requireUser } from "@/lib/auth";
import { getDb, mutateDb } from "@/lib/db";

type Ctx = { params: Promise<{ id: string }> };

export async function POST(_request: Request, { params }: Ctx) {
  try {
    const user = await requireUser(["job_seeker"]);
    const { id } = await params;
    const job = getDb().jobs.find((j) => j.id === id || j.slug === id);
    if (!job || job.status !== "approved") return fail("Lowongan tidak ditemukan.", 404);
    const exists = getDb().savedJobs.some((s) => s.userId === user.id && s.jobId === job.id);
    if (exists) return ok({ saved: true });
    await mutateDb((db) => {
      db.savedJobs.unshift({
        id: `sav-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        userId: user.id,
        jobId: job.id,
        createdAt: new Date().toISOString(),
      });
    });
    return ok({ saved: true, message: "Lowongan disimpan." });
  } catch (error) {
    return handleError(error);
  }
}

export async function DELETE(_request: Request, { params }: Ctx) {
  try {
    const user = await requireUser(["job_seeker"]);
    const { id } = await params;
    const job = getDb().jobs.find((j) => j.id === id || j.slug === id);
    if (!job) return fail("Lowongan tidak ditemukan.", 404);
    await mutateDb((db) => {
      db.savedJobs = db.savedJobs.filter((s) => !(s.userId === user.id && s.jobId === job.id));
    });
    return ok({ saved: false, message: "Lowongan dihapus dari daftar tersimpan." });
  } catch (error) {
    return handleError(error);
  }
}
