export const dynamic = "force-dynamic";

import { requirePageUser } from "@/lib/auth";
import {getDb, preloadDb } from "@/lib/db";
import { listPublicRoles } from "@/lib/loker-accounts";
import { AdminUsersTable } from "@/components/dashboard/admin-users-table";

export default async function AdminUsersPage() {
  await preloadDb();
  const admin = await requirePageUser(["admin"]);
  const users = getDb().users;
  const roles = await listPublicRoles();
  return (
    <div className="space-y-5">
      <div>
        <h2 className="font-heading text-lg font-bold text-brand-navy">Pengguna</h2>
        <p className="mt-1 text-sm text-ink-secondary">{users.length} akun terdaftar. Kelola peran dan status akun.</p>
      </div>
      <AdminUsersTable users={users} roles={roles} currentAdminId={admin.id} />
    </div>
  );
}
