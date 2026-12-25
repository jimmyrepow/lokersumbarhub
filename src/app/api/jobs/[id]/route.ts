import { fail, handleError, ok, readJson } from "@/lib/api";
import { getCurrentUser, requireUser } from "@/lib/auth";
import { mutateDb } from "@/lib/db";
import { getCompanyById, getJobById, getJobBySlug } from "@/lib/queries";
import { jobPostSchema } from "@/lib/validations";
import type { Job } from "@/lib/types";
import { isFutureDeadline, normalizeDeadline } from "@/lib/utils";

type Ctx = { params: Promise<{ id: string }> };

export async function GET(_request: Request, { params }: Ctx) {
  const { id } = await params;
  const found = getJobById(id) ?? getJobBySlug(id);
  if (!found) return fail("Lowongan tidak ditemukan.", 404);
  if (found.status !== "approved") {
    const user = await getCurrentUser();
    const company = getCompanyById(found.companyId);
    const canPreview = Boolean(
      user && (user.role === "admin" || (user.role === "employer" && company?.ownerId === user.id)),
    );
    if (!canPreview) return fail("Lowongan tidak ditemukan.", 404);
  }
  return ok(found);
}

export async function PATCH(request: Request, { params }: Ctx) {
  try {
    const user = await requireUser(["employer", "admin"]);
    const { id } = await params;
    const db = (await import("@/lib/db")).getDb();
    const job = db.jobs.find((j) => j.id === id);
    if (!job) return fail("Lowongan tidak ditemukan.", 404);
    const company = getCompanyById(job.companyId);
    if (user.role !== "admin" && company?.ownerId !== user.id) {
      return fail("Anda tidak memiliki akses ke lowongan ini.", 403);
    }
    const body = (await readJson(request)) as Record<string, unknown>;
    if (body.action === "close" || body.action === "reopen") {
      await mutateDb((draft) => {
        const target = draft.jobs.find((j) => j.id === id);
        if (!target) return;
        target.status = body.action === "close" ? "expired" : "pending";
        target.updatedAt = new Date().toISOString();
      });
      return ok({ message: body.action === "close" ? "Lowongan ditutup." : "Lowongan diajukan ulang untuk moderasi." });
    }
    const data = jobPostSchema.partial().parse(body);
    if (data.deadline && !isFutureDeadline(data.deadline)) {
      return fail("Batas pendaftaran harus setelah tanggal hari ini.", 422, { deadline: "Pilih tanggal di masa depan" });
    }
    const method = data.applicationMethod ?? job.applicationMethod;
    const externalUrl = data.externalUrl !== undefined ? data.externalUrl : job.externalUrl;
    if (method === "external" && !externalUrl) {
      return fail("URL pendaftaran eksternal wajib diisi.", 422, { externalUrl: "Masukkan tautan pendaftaran" });
    }
    if (data.salaryMin && data.salaryMax && data.salaryMax < data.salaryMin) {
      return fail("Gaji maksimum tidak boleh lebih kecil dari gaji minimum.", 422, { salaryMax: "Periksa rentang gaji" });
    }
    const submit = body.submit === true;
    let needsModeration = false;
    if (user.role !== "admin" && job.status !== "draft") {
      needsModeration = true;
    } else if (user.role !== "admin" && submit) {
      needsModeration = true;
    }
    delete (data as { submit?: boolean }).submit;
    if (user.role !== "admin") delete (data as { companyId?: string }).companyId;
    await mutateDb((draft) => {
      const target = draft.jobs.find((j) => j.id === id);
      if (!target) return;
      Object.assign(target, data, { updatedAt: new Date().toISOString() });
      if (data.employmentType) target.employmentType = data.employmentType as Job["employmentType"];
      if (data.workArrangement) target.workArrangement = data.workArrangement as Job["workArrangement"];
      if (data.education) target.education = data.education as Job["education"];
      if (data.deadline) target.deadline = normalizeDeadline(data.deadline);
      if (data.experienceMin !== undefined) {
        target.experienceLabel = data.experienceMin === 0 ? "Fresh Graduate" : `${data.experienceMin} tahun pengalaman`;
      }
      if (needsModeration) {
        target.status = "pending";
        target.updatedAt = new Date().toISOString();
      }
    });
    return ok({ message: needsModeration ? "Lowongan diperbarui dan dikirim ulang untuk moderasi admin." : "Lowongan diperbarui." });
  } catch (error) {
    return handleError(error);
  }
}

export async function DELETE(_request: Request, { params }: Ctx) {
  try {
    const user = await requireUser(["employer", "admin"]);
    const { id } = await params;
    const db = (await import("@/lib/db")).getDb();
    const job = db.jobs.find((j) => j.id === id);
    if (!job) return fail("Lowongan tidak ditemukan.", 404);
    const company = getCompanyById(job.companyId);
    if (user.role !== "admin" && company?.ownerId !== user.id) return fail("Akses ditolak.", 403);
    if (user.role !== "admin" && job.status !== "draft") {
      return fail("Hanya draf yang dapat dihapus oleh perusahaan. Hubungi admin untuk lowongan aktif.", 403);
    }
    await mutateDb((draft) => {
      draft.jobs = draft.jobs.filter((j) => j.id !== id);
      draft.savedJobs = draft.savedJobs.filter((s) => s.jobId !== id);
      draft.applications = draft.applications.filter((a) => a.jobId !== id);
    });
    return ok({ message: "Lowongan dihapus." });
  } catch (error) {
    return handleError(error);
  }
}
