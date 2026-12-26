export const dynamic = "force-dynamic";

import Link from "next/link";
import { Download, PlusCircle } from "lucide-react";
import { EmptyState } from "@/components/ui/empty-state";
import { EmployerJobsTable } from "@/components/dashboard/employer-jobs-table";
import { JobImportModal } from "@/components/dashboard/job-import-modal";
import { requirePageUser } from "@/lib/auth";
import {getDb, preloadDb } from "@/lib/db";

export default async function EmployerJobsPage() {
  await preloadDb();
  const user = await requirePageUser(["employer"]);
  const db = getDb();
  const company = db.companies.find((c) => c.ownerId === user.id);
  const jobs = company ? db.jobs.filter((j) => j.companyId === company.id).sort((a, b) => b.createdAt.localeCompare(a.createdAt)) : [];
  const counts: Record<string, number> = {};
  for (const a of db.applications) counts[a.jobId] = (counts[a.jobId] ?? 0) + 1;

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-heading text-lg font-bold text-brand-navy">Lowongan Saya</h2>
          <p className="mt-1 text-sm text-ink-secondary">{jobs.length} lowongan yang pernah Anda buat.</p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <JobImportModal />
          {jobs.length > 0 && (
            <a href="/api/jobs/export" download className="btn-outline px-4 py-2.5 text-xs">
              <Download className="h-4 w-4" /> Ekspor CSV
            </a>
          )}
          <Link href="/employer/buat-lowongan" className="btn-primary"><PlusCircle className="h-4 w-4" /> Buat Lowongan</Link>
        </div>
      </div>
      {jobs.length === 0 ? (
        <div className="card-base p-6"><EmptyState title="Belum ada lowongan" description="Buat lowongan pertama Anda sekarang, atau impor beberapa lowongan sekaligus dari Excel/CSV." actionLabel="Buat Lowongan" actionHref="/employer/buat-lowongan" /></div>
      ) : (
        <EmployerJobsTable jobs={jobs} applicationCounts={counts} />
      )}
    </div>
  );
}
