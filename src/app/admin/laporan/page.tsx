export const dynamic = "force-dynamic";

import {getDb, preloadDb } from "@/lib/db";
import { AdminReportsTable } from "@/components/dashboard/admin-reports-table";

export default async function AdminReportsPage() {
  await preloadDb();
  const reports = getDb().reports;
  return (
    <div className="space-y-5">
      <div>
        <h2 className="font-heading text-lg font-bold text-brand-navy">Laporan Lowongan & Perusahaan</h2>
        <p className="mt-1 text-sm text-ink-secondary">Tindak lanjuti laporan penipuan, informasi tidak sesuai, dan masalah verifikasi.</p>
      </div>
      <AdminReportsTable reports={reports} />
    </div>
  );
}
