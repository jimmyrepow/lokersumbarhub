import { fail, handleError, ok, readJson } from "@/lib/api";
import { requireUser } from "@/lib/auth";
import { getDb, mutateDb } from "@/lib/db";
import { getPublicCompanies } from "@/lib/queries";
import { companyProfileSchema } from "@/lib/validations";
import { z } from "zod";

export async function GET() {
  return ok(getPublicCompanies());
}

export async function PATCH(request: Request) {
  try {
    const user = await requireUser(["employer"]);
    const body = (await readJson(request)) as Record<string, unknown>;
    if (body.action === "request_verification") {
      const { businessLicense, npwp, documentNote } = z
        .object({
          businessLicense: z.string().trim().min(5, "Nomor izin usaha wajib diisi"),
          npwp: z.string().trim().optional().default(""),
          documentNote: z.string().trim().max(1000).optional().default(""),
        })
        .parse(body);
      const db = getDb();
      const company = db.companies.find((c) => c.ownerId === user.id);
      if (!company) return fail("Perusahaan tidak ditemukan.", 404);
      await mutateDb((draft) => {
        const target = draft.companies.find((c) => c.id === company.id);
        if (target) {
          target.verificationStatus = "pending";
          target.updatedAt = new Date().toISOString();
        }
        draft.verifications.unshift({
          id: `ver-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          companyId: company.id,
          businessLicense,
          npwp,
          documentNote,
          status: "pending",
          createdAt: new Date().toISOString(),
        });
        for (const admin of draft.users.filter((u) => u.role === "admin" && u.status === "active")) {
          draft.notifications.unshift({
            id: `ntf-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
            userId: admin.id,
            title: "Permintaan verifikasi perusahaan",
            message: `${company.name} mengajukan verifikasi data perusahaan.`,
            type: "admin",
            link: "/admin/perusahaan",
            read: false,
            createdAt: new Date().toISOString(),
          });
        }
      });
      return ok({ message: "Permintaan verifikasi dikirim dan menunggu pemeriksaan admin." });
    }

    const data = companyProfileSchema.parse(body);
    await mutateDb((db) => {
      const target = db.companies.find((c) => c.ownerId === user.id);
      if (target) {
        Object.assign(target, data, { updatedAt: new Date().toISOString() });
      }
    });
    return ok({ message: "Profil perusahaan berhasil disimpan." });
  } catch (error) {
    return handleError(error);
  }
}
