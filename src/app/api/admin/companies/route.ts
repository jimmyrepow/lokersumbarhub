import { fail, handleError, ok, readJson } from "@/lib/api";
import { requireUser } from "@/lib/auth";
import { getDb, mutateDb } from "@/lib/db";
import { createNotification, logAdminAction } from "@/lib/queries";
import { z } from "zod";

const schema = z.object({
  companyId: z.string().min(1),
  action: z.enum(["verify", "reject_verification", "request_documents", "suspend", "activate"]),
  note: z.string().max(1000).optional().default(""),
});

export async function POST(request: Request) {
  try {
    const admin = await requireUser(["admin"]);
    const { companyId, action, note } = schema.parse(await readJson(request));
    const db = getDb();
    const company = db.companies.find((c) => c.id === companyId);
    if (!company) return fail("Perusahaan tidak ditemukan.", 404);

    await mutateDb((draft) => {
      const target = draft.companies.find((c) => c.id === companyId);
      if (!target) return;
      if (action === "verify") {
        target.verified = true;
        target.verificationStatus = "verified";
        target.status = "active";
      } else if (action === "reject_verification") {
        target.verified = false;
        target.verificationStatus = "rejected";
      } else if (action === "request_documents") {
        target.verified = false;
        target.verificationStatus = "pending";
      } else if (action === "suspend") {
        target.verified = false;
        target.status = "suspended";
      } else {
        target.status = "active";
      }
      target.verificationNote = note;
      target.updatedAt = new Date().toISOString();
      const latest = draft.verifications.find((v) => v.companyId === companyId && v.status === "pending");
      if (latest && ["verify", "reject_verification", "request_documents"].includes(action)) {
        latest.status = action === "verify" ? "approved" : action === "request_documents" ? "revision" : "rejected";
        latest.reviewNote = note;
        latest.reviewedBy = admin.id;
        latest.reviewedAt = new Date().toISOString();
      }
    });

    const labels: Record<string, string> = {
      verify: "Perusahaan Anda telah terverifikasi oleh admin.",
      reject_verification: `Pengajuan verifikasi ditolak. ${note}`,
      request_documents: `Dokumen tambahan diperlukan. ${note}`,
      suspend: `Akun perusahaan ditangguhkan. ${note}`,
      activate: "Akun perusahaan diaktifkan kembali.",
    };
    await createNotification({
      userId: company.ownerId,
      title: "Status perusahaan diperbarui",
      message: labels[action],
      type: "company",
      link: "/employer/profil",
    });
    await logAdminAction(admin, action, "company", companyId, `${company.name} — ${note}`);
    return ok({ message: "Status perusahaan diperbarui." });
  } catch (error) {
    return handleError(error);
  }
}
