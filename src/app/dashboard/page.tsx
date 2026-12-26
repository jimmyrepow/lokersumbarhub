export const dynamic = "force-dynamic";

import Link from "next/link";
import Image from "next/image";
import { ArrowRight, Bookmark, CheckCircle2, FileText, Send, TrendingUp, XCircle } from "lucide-react";
import { StatCard } from "@/components/dashboard/stat-card";
import { JobCard } from "@/components/jobs/job-card";
import { Badge } from "@/components/ui/badge";
import { EmptyState } from "@/components/ui/empty-state";
import { requirePageUser } from "@/lib/auth";
import {getDb, preloadDb } from "@/lib/db";
import { getActiveJobs } from "@/lib/queries";
import { APPLICATION_STATUS_LABELS } from "@/lib/constants";
import { formatShortDate } from "@/lib/utils";

export default async function JobSeekerOverview() {
  await preloadDb();
  const user = await requirePageUser(["job_seeker"]);
  const db = getDb();
  const profile = db.profiles.find((p) => p.userId === user.id);
  const applications = db.applications.filter((a) => a.userId === user.id);
  const saved = db.savedJobs.filter((s) => s.userId === user.id);
  const jobMap = new Map(db.jobs.map((j) => [j.id, j]));
  const companyMap = new Map(db.companies.map((c) => [c.id, c]));

  const fields = [profile?.fullName, profile?.phone, profile?.city, profile?.headline, profile?.summary, profile?.skills?.length, profile?.education?.length, db.resumes.some((r) => r.userId === user.id)];
  const completion = Math.round((fields.filter(Boolean).length / fields.length) * 100);

  const active = getActiveJobs();
  const recommended = active
    .map((job) => ({
      job,
      score:
        (profile?.preferredCategories.length ? 1 : 0) +
        (profile?.preferredLocations.includes(job.location) ? 2 : 0) +
        (profile?.skills ?? []).filter((s) => job.skills.some((js) => js.toLowerCase().includes(s.toLowerCase()))).length,
    }))
    .sort((a, b) => b.score - a.score)
    .slice(0, 4)
    .map((x) => x.job);

  return (
    <div className="space-y-8">
      <div className="rounded-2xl bg-gradient-to-r from-brand-primary to-brand-navy p-6 text-white sm:p-8">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-brand-light">Selamat datang</p>
            <h2 className="mt-1 font-heading text-2xl font-bold">{profile?.fullName || user.email.split("@")[0]}</h2>
            <p className="mt-2 text-sm text-brand-light/85">Lengkapi profil dan CV agar peluangmu semakin besar ditemukan perusahaan.</p>
          </div>
          <div className="flex items-center gap-3">
            <Image
              src="/images/sumbarhub/job-tracking-progress-illustration.webp"
              alt=""
              width={160}
              height={107}
              sizes="160px"
              className="hidden h-auto w-28 object-contain sm:block"
            />
            <div className="rounded-xl bg-white/10 p-4 text-center backdrop-blur-sm">
              <p className="font-sans text-2xl font-semibold">{completion}%</p>
              <p className="text-xs text-brand-light">Kelengkapan Profil</p>
            </div>
          </div>
        </div>
        <div className="mt-5 flex flex-wrap gap-2">
          <Link href="/dashboard/profil" className="rounded-xl bg-white px-4 py-2 text-xs font-bold text-brand-primary hover:bg-brand-light">Lengkapi Profil</Link>
          <Link href="/dashboard/cv" className="rounded-xl border border-white/30 px-4 py-2 text-xs font-bold text-white hover:bg-white/10">Kelola CV</Link>
          <Link href="/lowongan" className="rounded-xl border border-white/30 px-4 py-2 text-xs font-bold text-white hover:bg-white/10">Cari Lowongan</Link>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Total Lamaran" value={applications.length} icon={Send} />
        <StatCard label="Diproses" value={applications.filter((a) => ["terkirim", "ditinjau", "dalam_seleksi", "wawancara"].includes(a.status)).length} icon={TrendingUp} accent="orange" />
        <StatCard label="Diterima" value={applications.filter((a) => a.status === "diterima").length} icon={CheckCircle2} accent="success" />
        <StatCard label="Ditolak" value={applications.filter((a) => a.status === "ditolak").length} icon={XCircle} accent="danger" />
      </div>

      <section>
        <div className="mb-4 flex items-center justify-between">
          <h2 className="font-heading text-lg font-bold text-brand-navy">Rekomendasi Lowongan</h2>
          <Link href="/lowongan" className="inline-flex items-center gap-1 text-xs font-semibold text-brand-primary hover:underline">Lihat semua <ArrowRight className="h-3.5 w-3.5" /></Link>
        </div>
        {recommended.length > 0 ? (
          <div className="grid gap-4 md:grid-cols-2">
            {recommended.map((job) => (
              <JobCard key={job.id} job={job} company={companyMap.get(job.companyId)} initiallySaved={saved.some((s) => s.jobId === job.id)} />
            ))}
          </div>
        ) : (
          <EmptyState
            title="Belum ada rekomendasi lowongan"
            description="Coba jelajahi semua lowongan atau lengkapi preferensi karier pada profil agar rekomendasi lebih sesuai."
            illustration={{
              src: "/images/sumbarhub/modern-job-search-illustration.webp",
              alt: "Pencari kerja sedang mencari peluang baru",
            }}
            actionLabel="Jelajahi Lowongan"
            actionHref="/lowongan"
          />
        )}
      </section>

      <section className="card-base overflow-hidden">
        <div className="flex items-center justify-between border-b border-line px-5 py-4">
          <h2 className="font-heading text-base font-bold text-brand-navy">Lamaran Terbaru</h2>
          <Link href="/dashboard/lamaran" className="inline-flex items-center gap-1 text-xs font-semibold text-brand-primary hover:underline">Semua lamaran <ArrowRight className="h-3.5 w-3.5" /></Link>
        </div>
        {applications.length === 0 ? (
          <div className="p-6">
            <EmptyState
              title="Belum ada lamaran"
              description="Mulai lamar lowongan yang sesuai dengan keahlian Anda."
              illustration={{
                src: "/images/sumbarhub/empty-applications-clipboard-illustration.webp",
                alt: "Clipboard lamaran yang masih kosong",
              }}
              actionLabel="Cari Lowongan"
              actionHref="/lowongan"
            />
          </div>
        ) : (
          <div className="divide-y divide-line">
            {applications.slice(0, 5).map((a) => {
              const job = jobMap.get(a.jobId);
              return (
                <div key={a.id} className="flex flex-wrap items-center justify-between gap-3 px-5 py-4">
                  <div>
                    <p className="text-sm font-bold text-brand-navy">{job?.title ?? "Lowongan"}</p>
                    <p className="mt-0.5 text-xs text-ink-secondary">{companyMap.get(a.companyId)?.name} · {formatShortDate(a.createdAt)}</p>
                  </div>
                  <Badge variant={a.status === "diterima" ? "success" : a.status === "ditolak" ? "danger" : "primary"}>
                    {APPLICATION_STATUS_LABELS[a.status]}
                  </Badge>
                </div>
              );
            })}
          </div>
        )}
      </section>

      <div className="grid gap-4 sm:grid-cols-2">
        <Link href="/dashboard/tersimpan" className="card-base flex items-center gap-4 p-5 transition hover:border-brand-primary/35 hover:shadow-lift">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-brand-soft text-brand-primary"><Bookmark className="h-5 w-5" /></div>
          <div><p className="font-heading text-sm font-bold text-brand-navy">{saved.length} Lowongan Tersimpan</p><p className="text-xs text-ink-secondary">Tinjau kembali sebelum batas pendaftaran</p></div>
        </Link>
        <Link href="/dashboard/cv" className="card-base flex items-center gap-4 p-5 transition hover:border-brand-primary/35 hover:shadow-lift">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#FEF3C7] text-[#B45309]"><FileText className="h-5 w-5" /></div>
          <div><p className="font-heading text-sm font-bold text-brand-navy">CV Saya</p><p className="text-xs text-ink-secondary">Kelola berkas PDF atau buat CV baru</p></div>
        </Link>
      </div>
    </div>
  );
}
