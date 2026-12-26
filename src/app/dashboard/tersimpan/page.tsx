export const dynamic = "force-dynamic";

import Link from "next/link";
import { JobCard } from "@/components/jobs/job-card";
import { EmptyState } from "@/components/ui/empty-state";
import { requirePageUser } from "@/lib/auth";
import {getDb, preloadDb } from "@/lib/db";
import { isExpired } from "@/lib/utils";

export default async function SavedJobsPage() {
  await preloadDb();
  const user = await requirePageUser(["job_seeker"]);
  const db = getDb();
  const saved = db.savedJobs.filter((s) => s.userId === user.id);
  const jobMap = new Map(db.jobs.map((j) => [j.id, j]));
  const companyMap = new Map(db.companies.map((c) => [c.id, c]));
  const categoryMap = new Map(db.categories.map((c) => [c.id, c.name]));
  const items = saved.map((s) => jobMap.get(s.jobId)).filter((j) => j && j.status === "approved" && !isExpired(j.deadline));

  return (
    <div className="space-y-5">
      <div>
        <h2 className="font-heading text-lg font-bold text-brand-navy">Lowongan Tersimpan</h2>
        <p className="mt-1 text-sm text-ink-secondary">{items.length} lowongan tersimpan untuk ditinjau kembali.</p>
      </div>
      {items.length === 0 ? (
        <div className="card-base p-6">
          <EmptyState
            title="Belum ada lowongan tersimpan"
            description="Klik ikon simpan pada kartu lowongan untuk menyimpannya di sini."
            illustration={{
              src: "/images/sumbarhub/empty-bookmark-illustration.webp",
              alt: "Penanda lowongan tersimpan yang belum digunakan",
            }}
            actionLabel="Jelajahi Lowongan"
            actionHref="/lowongan"
          />
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {items.map((job) => job && (
            <JobCard
              key={job.id}
              job={job}
              company={companyMap.get(job.companyId)}
              categoryName={categoryMap.get(job.categoryId)}
              initiallySaved
            />
          ))}
        </div>
      )}
      <Link href="/lowongan" className="inline-flex text-xs font-semibold text-brand-primary hover:underline">← Kembali ke semua lowongan</Link>
    </div>
  );
}
