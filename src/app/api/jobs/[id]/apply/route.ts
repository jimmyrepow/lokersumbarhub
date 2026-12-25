import { fail, handleError, ok, rateLimit, readJson } from "@/lib/api";
import { requireUser } from "@/lib/auth";
import { getDb, mutateDb } from "@/lib/db";
import { createNotification } from "@/lib/queries";
import { applicationSchema } from "@/lib/validations";
import { isExpired } from "@/lib/utils";

type Ctx = { params: Promise<{ id: string }> };

export async function POST(request: Request, { params }: Ctx) {
  try {
    const user = await requireUser(["job_seeker"]);
    if (!rateLimit(`apply:${user.id}`, 15, 60000)) return fail("Terlalu banyak lamaran dalam waktu singkat.", 429);
    const { id } = await params;
    const body = (await readJson(request)) as Record<string, unknown>;
    const data = applicationSchema.parse({ ...body, jobId: id });
    const db = getDb();
    const job = db.jobs.find((j) => j.id === id || j.slug === id);
    if (!job || job.status !== "approved" || isExpired(job.deadline)) {
      return fail("Lowongan tidak aktif atau sudah berakhir.", 400);
    }
    if (db.applications.some((a) => a.jobId === job.id && a.userId === user.id)) {
      return fail("Anda sudah melamar lowongan ini.", 409);
    }
    const resume = data.resumeId ? db.resumes.find((r) => r.id === data.resumeId && r.userId === user.id) : null;
    if (data.resumeId && !resume) return fail("CV tidak ditemukan.", 400);
    const now = new Date().toISOString();
    const application = {
      id: `app-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      jobId: job.id,
      userId: user.id,
      companyId: job.companyId,
      coverLetter: data.coverLetter,
      resumeId: resume?.id ?? null,
      resumeName: resume?.fileName,
      status: "terkirim" as const,
      createdAt: now,
      updatedAt: now,
    };
    await mutateDb((draft) => {
      draft.applications.unshift(application);
    });
    await createNotification({
      userId: user.id,
      title: "Lamaran berhasil dikirim",
      message: `Lamaran Anda untuk "${job.title}" telah diterima dan menunggu tinjauan.`,
      type: "application",
      link: "/dashboard/lamaran",
    });
    const company = db.companies.find((c) => c.id === job.companyId);
    if (company) {
      await createNotification({
        userId: company.ownerId,
        title: "Pelamar baru",
        message: `Ada pelamar baru untuk lowongan "${job.title}".`,
        type: "company",
        link: "/employer/kandidat",
      });
    }
    return ok({ application, message: "Lamaran berhasil dikirim." }, 201);
  } catch (error) {
    return handleError(error);
  }
}
