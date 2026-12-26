import { fail, handleError, ok, readJson } from "@/lib/api";
import { requireUser } from "@/lib/auth";
import { getDb, mutateDb } from "@/lib/db";
import { logAdminAction, makeUniqueSlug } from "@/lib/queries";
import { prisma } from "@/lib/prisma";
import type { Company } from "@/lib/types";
import { z } from "zod";

const schema = z.object({
  userId: z.string().min(1),
  status: z.enum(["active", "suspended"]).optional(),
  role: z.enum(["job_seeker", "employer", "admin"]).optional(),
  roleCode: z.string().trim().min(2).max(40).optional(),
});

export async function PATCH(request: Request) {
  try {
    const admin = await requireUser(["admin"]);
    const { userId, status, role, roleCode } = schema.parse(await readJson(request));
    let resolvedAppRole = role;
    if (roleCode) {
      const catalog = await prisma.lokerRole.findUnique({ where: { code: roleCode } });
      if (!catalog || !catalog.active) return fail("Role tidak ditemukan.", 400);
      if (catalog.code === "admin" && userId !== admin.id) {
        return fail("Admin baru tidak dapat dibuat dari panel pengguna.", 400);
      }
      resolvedAppRole = catalog.appRole as "job_seeker" | "employer" | "admin";
    }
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
      if (resolvedAppRole) user.role = resolvedAppRole;
      if (roleCode) user.roleCode = roleCode;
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
    if (status || roleCode) {
      await prisma.lokerAccount.updateMany({
        where: { id: userId },
        data: {
          ...(status ? { status: status === "active" ? "ACTIVE" : "SUSPENDED" } : {}),
          ...(roleCode ? { roleCode, sessionVersion: { increment: 1 } } : {}),
        },
      });
    }
    await logAdminAction(admin, "update_user", "user", userId, `status=${status ?? target.status}, role=${roleCode ?? resolvedAppRole ?? target.role}`);
    return ok({ message: "Data pengguna diperbarui." });
  } catch (error) {
    return handleError(error);
  }
}
