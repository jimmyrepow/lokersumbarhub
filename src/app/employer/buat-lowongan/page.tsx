export const dynamic = "force-dynamic";

import Link from "next/link";
import { AlertCircle } from "lucide-react";
import { JobPostForm } from "@/components/dashboard/job-post-form";
import { requirePageUser } from "@/lib/auth";
import {getDb, preloadDb } from "@/lib/db";

export default async function CreateJobPage() {
  await preloadDb();
  const user = await requirePageUser(["employer"]);
  const db = getDb();
  const company = db.companies.find((c) => c.ownerId === user.id);
  const incomplete = !company || company.industry === "Belum diisi" || company.address === "Belum diisi";

  return (
    <div className="space-y-5">
      <div>
        <h2 className="font-heading text-lg font-bold text-brand-navy">Buat Lowongan Baru</h2>
        <p className="mt-1 text-sm text-ink-secondary">Simpan sebagai draf atau kirim untuk ditinjau admin sebelum tayang.</p>
      </div>
      {incomplete ? (
        <div className="card-base flex flex-col items-start gap-3 p-6">
          <div className="flex items-center gap-2 text-[#B45309]"><AlertCircle className="h-5 w-5" /><p className="font-heading text-sm font-bold">Lengkapi profil perusahaan terlebih dahulu</p></div>
          <p className="text-xs text-ink-secondary">Profil perusahaan yang lengkap wajib diisi sebelum Anda dapat memasang lowongan.</p>
          <Link href="/employer/profil" className="btn-primary">Buka Profil Perusahaan</Link>
        </div>
      ) : (
        <JobPostForm categories={db.categories} />
      )}
    </div>
  );
}
