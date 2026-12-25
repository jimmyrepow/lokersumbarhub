import { fail, handleError, ok, readJson } from "@/lib/api";
import { requireUser } from "@/lib/auth";
import { getDb, mutateDb } from "@/lib/db";
import { createNotification, logAdminAction } from "@/lib/queries";
import { z } from "zod";

const schema = z.object({
  jobId: z.string().min(1),
  action: z.enum(["approve", "reject", "revision", "suspend", "delete", "feature", "unfeature"]),
  note: z.string().max(1000).optional().default(""),
});

export async function POST(request: Request) {
  try {
    const admin = await requireUser(["admin"]);
    const { jobId, action, note } = schema.parse(await readJson(request));
    const db = getDb();
    const job = db.jobs.find((j) => j.id === jobId);
    if (!job) return fail("Lowongan tidak ditemukan.", 404);

    const statusMap: Record<string, typeof job.status> = {
      approve: "approved",
      reject: "rejected",
      revision: "revision",
      suspend: "suspended",
    };
    await mutateDb((draft) => {
      const target = draft.jobs.find((j) => j.id === jobId);
      if (!target) return;
      if (action === "delete") {
        draft.jobs = draft.jobs.filter((j) => j.id !== jobId);
        draft.savedJobs = draft.savedJobs.filter((s) => s.jobId !== jobId);
        draft.applications = draft.applications.filter((a) => a.jobId !== jobId);
        return;
      }
      if (action === "feature" || action === "unfeature") {
        target.featured = action === "feature";
      } else {
        target.status = statusMap[action];
        if (action === "approve") target.publishedAt = new Date().toISOString();
      }
      target.moderationNote = note;
      target.updatedAt = new Date().toISOString();
    });

    const company = db.companies.find((c) => c.id === job.companyId);
    if (company && statusMap[action]) {
      const messages: Record<string, string> = {
        approve: `Lowongan "${job.title}" telah disetujui dan dipublikasikan.`,
        reject: `Lowongan "${job.title}" ditolak. ${note}`,
        revision: `Lowongan "${job.title}" memerlukan revisi. ${note}`,
        suspend: `Lowongan "${job.title}" ditangguhkan. ${note}`,
      };
      await createNotification({
        userId: company.ownerId,
        title: "Hasil moderasi lowongan",
        message: messages[action],
        type: "company",
        link: "/employer/lowongan",
      });
    }
    await logAdminAction(admin, action, "job", jobId, `${job.title} — ${note}`);
    return ok({ message: "Tindakan moderasi berhasil diterapkan." });
  } catch (error) {
    return handleError(error);
  }
}
