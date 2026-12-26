export const dynamic = "force-dynamic";

import {getDb, preloadDb } from "@/lib/db";
import { AdminCompanyVerifications } from "@/components/dashboard/admin-company-verifications";

export default async function AdminCompaniesPage() {
  await preloadDb();
  const db = getDb();
  const rows = db.companies.map((company) => ({
    company,
    verification: db.verifications.find((v) => v.companyId === company.id && v.status === "pending")
      ?? db.verifications.find((v) => v.companyId === company.id),
  })).sort((a, b) => {
    const score = (x: typeof a) => x.company.verificationStatus === "pending" ? 0 : 1;
    return score(a) - score(b);
  });

  return (
    <div className="space-y-5">
      <div>
        <h2 className="font-heading text-lg font-bold text-brand-navy">Perusahaan & Verifikasi</h2>
        <p className="mt-1 text-sm text-ink-secondary">Tinjau pengajuan verifikasi, dokumen izin usaha, dan status akun perusahaan.</p>
      </div>
      <AdminCompanyVerifications rows={rows} />
    </div>
  );
}
