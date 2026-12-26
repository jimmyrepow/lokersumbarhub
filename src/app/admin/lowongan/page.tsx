export const dynamic = "force-dynamic";

import { Download } from "lucide-react";
import {getDb, preloadDb } from "@/lib/db";
import { AdminModerationQueue } from "@/components/dashboard/admin-moderation-queue";

export default async function AdminAllJobsPage() {
  await preloadDb();
  const db = getDb();
  const rows = db.jobs.map((job) => ({ job, company: db.companies.find((c) => c.id === job.companyId) }));
  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 className="font-heading text-lg font-bold text-brand-navy">Semua Lowongan</h2>
          <p className="mt-1 text-sm text-ink-secondary">{rows.length} lowongan dalam database, termasuk draf dan data demo.</p>
        </div>
        <a href="/api/jobs/export" download className="btn-outline px-4 py-2.5 text-xs">
          <Download className="h-4 w-4" /> Ekspor CSV
        </a>
      </div>
      <AdminModerationQueue rows={rows} />
    </div>
  );
}
