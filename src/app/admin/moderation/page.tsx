export const dynamic = "force-dynamic";

import {getDb, preloadDb } from "@/lib/db";
import { AdminModerationQueue } from "@/components/dashboard/admin-moderation-queue";

export default async function AdminModerationPage() {
  await preloadDb();
  const db = getDb();
  const jobs = db.jobs.filter((j) => ["pending", "revision", "approved", "rejected", "suspended"].includes(j.status));
  const rows = jobs.map((job) => ({ job, company: db.companies.find((c) => c.id === job.companyId) }));
  return (
    <div className="space-y-5">
      <div>
        <h2 className="font-heading text-lg font-bold text-brand-navy">Moderasi Lowongan</h2>
        <p className="mt-1 text-sm text-ink-secondary">Setujui, minta revisi, tolak, tangguhkan, atau jadikan unggulan lowongan.</p>
      </div>
      <AdminModerationQueue rows={rows} />
    </div>
  );
}
