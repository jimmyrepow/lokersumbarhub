export const dynamic = "force-dynamic";

import { requirePageUser } from "@/lib/auth";
import {getDb, preloadDb } from "@/lib/db";
import { CompanyProfileForm } from "@/components/dashboard/company-profile-form";

export default async function EmployerProfilePage() {
  await preloadDb();
  const user = await requirePageUser(["employer"]);
  const company = getDb().companies.find((c) => c.ownerId === user.id);
  if (!company) return <p className="text-sm text-ink-secondary">Profil perusahaan belum tersedia.</p>;
  return (
    <div className="space-y-5">
      <div>
        <h2 className="font-heading text-lg font-bold text-brand-navy">Profil Perusahaan</h2>
        <p className="mt-1 text-sm text-ink-secondary">Informasi ini ditampilkan pada halaman perusahaan dan setiap lowongan Anda.</p>
      </div>
      <CompanyProfileForm company={company} />
    </div>
  );
}
