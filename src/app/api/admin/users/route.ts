import { fail, handleError, ok, readJson } from "@/lib/api";
import { requireUser } from "@/lib/auth";
import { getDb, mutateDb } from "@/lib/db";
import { logAdminAction, makeUniqueSlug } from "@/lib/queries";
import type { Company } from "@/lib/types";
import { z } from "zod";

const schema = z.object({
  userId: z.string().min(1),
  status: z.enum(["active", "suspended"]).optional(),
  role: z.enum(["job_seeker", "employer", "admin"]).optional(),
});

export async function PATCH(request: Request) {
  try {
    const admin = await requireUser(["admin"]);
    const { userId, status, role } = schema.parse(await readJson(request));
    if (userId === admin.id && (status === "suspended" || (role && role !== "admin"))) {
      return fail("Anda tidak dapat menangguhkan atau menurunkan peran akun Anda sendiri.", 400);
    }
    const db = getDb();
    const target = db.users.find((u) => u.id === userId);
    if (!target) return fail("Pengguna tidak ditemukan.", 404);
    await mutateDb((draft) => {
      const user = draft.users.find((u) => u.id === userId);
      if (!user) return;
      if (status) user.status = status;
      if (role) user.role = role;
      const now = new Date().toISOString();
      user.updatedAt = now;
      // When promoting a user to employer, give them a company profile if they do not have one yet.
      if (user.role === "employer" && !draft.companies.some((c) => c.ownerId === user.id)) {
        const company: Company = {
          id: `cmp-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
          ownerId: user.id,
          name: `Perusahaan ${user.email.split("@")[0]}`,
          slug: makeUniqueSlug(`perusahaan-${user.email.split("@")[0]}`, (s) => draft.companies.some((c) => c.slug === s)),
          industry: "Belum diisi",
          location: "Kota Padang",
          address: "Belum diisi",
          phone: "-",
          picName: user.email.split("@")[0],
          description: "Lengkapi profil perusahaan Anda untuk mengajukan verifikasi dan memasang lowongan.",
          verified: false,
          verificationStatus: "unverified",
          status: "active",
          isDemo: false,
          createdAt: now,
          updatedAt: now,
        };
        draft.companies.push(company);
      }
    });
    await logAdminAction(admin, "update_user", "user", userId, `status=${status ?? target.status}, role=${role ?? target.role}`);
    return ok({ message: "Data pengguna diperbarui." });
  } catch (error) {
    return handleError(error);
  }
}
