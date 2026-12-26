export const dynamic = "force-dynamic";

import { EmptyState } from "@/components/ui/empty-state";
import { CandidateList } from "@/components/dashboard/candidate-list";
import { requirePageUser } from "@/lib/auth";
import {getDb, preloadDb } from "@/lib/db";

export default async function EmployerCandidatesPage() {
  await preloadDb();
  const user = await requirePageUser(["employer"]);
  const db = getDb();
  const company = db.companies.find((c) => c.ownerId === user.id);
  const jobIds = new Set(company ? db.jobs.filter((j) => j.companyId === company.id).map((j) => j.id) : []);
  const apps = db.applications.filter((a) => jobIds.has(a.jobId)).sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  const rows = apps.map((application) => ({
    application,
    profile: db.profiles.find((p) => p.userId === application.userId) ?? null,
    job: db.jobs.find((j) => j.id === application.jobId),
  }));

  return (
    <div className="space-y-5">
      <div>
        <h2 className="font-heading text-lg font-bold text-brand-navy">Kandidat & Lamaran</h2>
        <p className="mt-1 text-sm text-ink-secondary">Tinjau lamaran masuk, perbarui status seleksi, dan beri catatan untuk kandidat.</p>
      </div>
      {rows.length === 0 ? (
        <div className="card-base p-6"><EmptyState title="Belum ada kandidat" description="Lamaran akan muncul di sini setelah pencari kerja melamar lowongan Anda." /></div>
      ) : (
        <CandidateList rows={rows} />
      )}
    </div>
  );
}
