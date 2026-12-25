import { fail, handleError, ok, readJson } from "@/lib/api";
import { requireUser } from "@/lib/auth";
import { getDb, mutateDb } from "@/lib/db";
import { createNotification } from "@/lib/queries";
import { z } from "zod";

export async function GET() {
  try {
    const user = await requireUser(["job_seeker", "employer", "admin"]);
    const db = getDb();
    if (user.role === "job_seeker") {
      return ok(db.applications.filter((a) => a.userId === user.id));
    }
    if (user.role === "employer") {
      const owned = new Set(db.companies.filter((c) => c.ownerId === user.id).map((c) => c.id));
      return ok(db.applications.filter((a) => owned.has(a.companyId)));
    }
    return ok(db.applications);
  } catch (error) {
    return handleError(error);
  }
}

const patchSchema = z.object({
  id: z.string().min(1),
  status: z.enum(["terkirim", "ditinjau", "dalam_seleksi", "wawancara", "diterima", "ditolak"]),
  employerNote: z.string().max(1000).optional(),
});

export async function PATCH(request: Request) {
  try {
    const user = await requireUser(["employer", "admin"]);
    const data = patchSchema.parse(await readJson(request));
    const db = getDb();
    const app = db.applications.find((a) => a.id === data.id);
    if (!app) return fail("Lamaran tidak ditemukan.", 404);
    if (user.role !== "admin") {
      const company = db.companies.find((c) => c.id === app.companyId && c.ownerId === user.id);
      if (!company) return fail("Akses ditolak.", 403);
    }
    await mutateDb((draft) => {
      const target = draft.applications.find((a) => a.id === data.id);
      if (!target) return;
      target.status = data.status;
      if (data.employerNote !== undefined) target.employerNote = data.employerNote;
      target.updatedAt = new Date().toISOString();
    });
    const job = db.jobs.find((j) => j.id === app.jobId);
    const labels: Record<string, string> = {
      ditinjau: "sedang ditinjau",
      dalam_seleksi: "masuk tahap seleksi",
      wawancara: "diundang wawancara",
      diterima: "diterima",
      ditolak: "tidak lolos seleksi",
    };
    await createNotification({
      userId: app.userId,
      title: "Pembaruan status lamaran",
      message: `Lamaran Anda untuk "${job?.title ?? "lowongan"}" ${labels[data.status] ?? "diperbarui"}.`,
      type: "application",
      link: "/dashboard/lamaran",
    });
    return ok({ message: "Status lamaran diperbarui." });
  } catch (error) {
    return handleError(error);
  }
}
