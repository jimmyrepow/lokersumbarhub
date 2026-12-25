import { fail, handleError, ok } from "@/lib/api";
import { requireUser } from "@/lib/auth";
import { getDb } from "@/lib/db";
import { readResumeDataUrl } from "@/lib/resume-storage";

type Ctx = { params: Promise<{ id: string }> };

export async function GET(_request: Request, { params }: Ctx) {
  try {
    const user = await requireUser(["job_seeker", "employer", "admin"]);
    const { id } = await params;
    const db = getDb();
    const resume = db.resumes.find((r) => r.id === id);
    if (!resume) return fail("CV tidak ditemukan.", 404);
    if (user.role === "job_seeker" && resume.userId !== user.id) return fail("Akses ditolak.", 403);
    if (user.role === "employer") {
      const owned = new Set(db.companies.filter((c) => c.ownerId === user.id).map((c) => c.id));
      const permitted = db.applications.some((a) => a.resumeId === id && owned.has(a.companyId));
      if (!permitted) return fail("Akses ditolak.", 403);
    }
    const dataUrl = readResumeDataUrl(resume);
    if (!dataUrl) return fail("Berkas CV tidak ditemukan di penyimpanan.", 404);
    return ok({ fileName: resume.fileName, mimeType: resume.mimeType, dataUrl });
  } catch (error) {
    return handleError(error);
  }
}
