export const dynamic = "force-dynamic";

import Link from "next/link";
import Image from "next/image";
import { Badge } from "@/components/ui/badge";
import { EmptyState } from "@/components/ui/empty-state";
import { requirePageUser } from "@/lib/auth";
import {getDb, preloadDb } from "@/lib/db";
import { APPLICATION_STATUS_LABELS } from "@/lib/constants";
import { formatShortDate } from "@/lib/utils";

export default async function ApplicationsPage() {
  await preloadDb();
  const user = await requirePageUser(["job_seeker"]);
  const db = getDb();
  const apps = db.applications.filter((a) => a.userId === user.id).sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  const jobMap = new Map(db.jobs.map((j) => [j.id, j]));
  const companyMap = new Map(db.companies.map((c) => [c.id, c]));

  return (
    <div className="space-y-5">
      <div>
        <h2 className="font-heading text-lg font-bold text-brand-navy">Lamaran Saya</h2>
        <p className="mt-1 text-sm text-ink-secondary">Pantau status setiap lamaran yang telah Anda kirimkan.</p>
      </div>
      {apps.length === 0 ? (
        <div className="card-base p-6">
          <EmptyState
            title="Belum ada lamaran"
            description="Temukan lowongan yang cocok dan kirim lamaran Anda langsung melalui platform."
            illustration={{
              src: "/images/sumbarhub/empty-applications-clipboard-illustration.webp",
              alt: "Clipboard lamaran yang masih kosong",
            }}
            actionLabel="Cari Lowongan"
            actionHref="/lowongan"
          />
        </div>
      ) : (
        <>
          <div className="flex items-center gap-4 rounded-card border border-brand-light bg-brand-pale px-5 py-3">
            <Image
              src="/images/sumbarhub/online-job-application-success.webp"
              alt=""
              width={128}
              height={85}
              sizes="128px"
              className="h-auto w-20 shrink-0 object-contain sm:w-24"
            />
            <p className="text-sm font-medium leading-relaxed text-brand-navy">
              Lamaran Anda tercatat. Pantau pembaruan status dan tindak lanjut perusahaan di halaman ini.
            </p>
          </div>
          <div className="space-y-3">
            {apps.map((a) => {
              const job = jobMap.get(a.jobId);
              const company = companyMap.get(a.companyId);
              return (
                <div key={a.id} className="card-base p-5">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="font-heading text-base font-bold text-brand-navy">
                          {job ? <Link href={`/lowongan/${job.slug}`} className="hover:text-brand-primary hover:underline">{job.title}</Link> : "Lowongan"}
                        </h3>
                        <Badge variant={a.status === "diterima" ? "success" : a.status === "ditolak" ? "danger" : a.status === "wawancara" ? "orange" : "primary"}>
                          {APPLICATION_STATUS_LABELS[a.status]}
                        </Badge>
                      </div>
                      <p className="mt-1 text-xs text-ink-secondary">{company?.name} · Dilamar {formatShortDate(a.createdAt)}</p>
                    </div>
                    <span className="rounded-lg bg-surface-soft px-3 py-1.5 text-[11px] font-medium text-ink-secondary">
                      CV: {a.resumeName ?? "Profil"}
                    </span>
                  </div>
                  {a.coverLetter && <p className="mt-3 rounded-xl bg-surface-soft p-3 text-xs leading-relaxed text-ink-secondary">Surat lamaran: {a.coverLetter}</p>}
                  {a.employerNote && <p className="mt-2 rounded-xl bg-brand-pale p-3 text-xs leading-relaxed text-brand-navy">Catatan perusahaan: {a.employerNote}</p>}
                </div>
              );
            })}
          </div>
        </>
      )}
    </div>
  );
}
