export const dynamic = "force-dynamic";

import Link from "next/link";
import { ArrowRight, Briefcase, Building2, CheckCircle2, Clock3, PlusCircle, Users } from "lucide-react";
import { StatCard } from "@/components/dashboard/stat-card";
import { Badge } from "@/components/ui/badge";
import { EmptyState } from "@/components/ui/empty-state";
import { requirePageUser } from "@/lib/auth";
import {getDb, preloadDb } from "@/lib/db";
import { APPLICATION_STATUS_LABELS } from "@/lib/constants";
import { formatShortDate } from "@/lib/utils";

export default async function EmployerOverview() {
  await preloadDb();
  const user = await requirePageUser(["employer"]);
  const db = getDb();
  const company = db.companies.find((c) => c.ownerId === user.id);
  const jobs = company ? db.jobs.filter((j) => j.companyId === company.id) : [];
  const jobIds = new Set(jobs.map((j) => j.id));
  const apps = db.applications.filter((a) => jobIds.has(a.jobId));
  const profile = db.profiles;
  const verifications = company ? db.verifications.filter((v) => v.companyId === company.id) : [];

  return (
    <div className="space-y-8">
      <div className="rounded-2xl bg-gradient-to-r from-brand-primary to-brand-navy p-6 text-white sm:p-8">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-brand-light">Panel Perusahaan</p>
            <h2 className="mt-1 font-heading text-2xl font-bold">{company?.name ?? "Perusahaan Anda"}</h2>
            <p className="mt-2 text-sm text-brand-light/85">Status verifikasi: <strong className="text-white">{company?.verified ? "Terverifikasi" : company?.verificationStatus === "pending" ? "Menunggu pemeriksaan" : "Belum terverifikasi"}</strong></p>
          </div>
          <Link href="/employer/buat-lowongan" className="inline-flex items-center justify-center gap-2 rounded-xl bg-brand-orange px-5 py-3 text-sm font-bold text-white shadow-card hover:brightness-105">
            <PlusCircle className="h-4 w-4" /> Pasang Lowongan
          </Link>
        </div>
        {!company?.verified && company?.verificationStatus !== "pending" && (
          <div className="mt-5 rounded-xl border border-white/20 bg-white/10 p-4 text-xs text-brand-light">
            Ajukan verifikasi perusahaan di halaman <Link href="/employer/profil" className="font-bold text-white underline">Profil Perusahaan</Link> agar lowongan tampil lebih dipercaya pencari kerja.
          </div>
        )}
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Total Lowongan" value={jobs.length} icon={Briefcase} />
        <StatCard label="Sedang Tayang" value={jobs.filter((j) => j.status === "approved").length} icon={CheckCircle2} accent="success" />
        <StatCard label="Menunggu Moderasi" value={jobs.filter((j) => j.status === "pending" || j.status === "revision").length} icon={Clock3} accent="orange" />
        <StatCard label="Lamaran Masuk" value={apps.length} icon={Users} accent="primary" />
      </div>

      <section className="card-base overflow-hidden">
        <div className="flex items-center justify-between border-b border-line px-5 py-4">
          <h2 className="font-heading text-base font-bold text-brand-navy">Lowongan Terbaru</h2>
          <Link href="/employer/lowongan" className="inline-flex items-center gap-1 text-xs font-semibold text-brand-primary hover:underline">Kelola semua <ArrowRight className="h-3.5 w-3.5" /></Link>
        </div>
        {jobs.length === 0 ? (
          <div className="p-6"><EmptyState title="Belum ada lowongan" description="Buat lowongan pertama Anda dan jangkau pencari kerja di seluruh Sumatera Barat." actionLabel="Buat Lowongan" actionHref="/employer/buat-lowongan" /></div>
        ) : (
          <div className="divide-y divide-line">
            {jobs.slice(0, 5).map((j) => (
              <div key={j.id} className="flex flex-wrap items-center justify-between gap-3 px-5 py-4">
                <div>
                  <Link href={`/lowongan/${j.slug}`} className="text-sm font-bold text-brand-navy hover:text-brand-primary hover:underline">{j.title}</Link>
                  <p className="mt-0.5 text-xs text-ink-secondary">{j.location} · Batas {formatShortDate(j.deadline)} · {apps.filter((a) => a.jobId === j.id).length} lamaran</p>
                </div>
                <Badge variant={j.status === "approved" ? "success" : j.status === "rejected" ? "danger" : j.status === "draft" ? "neutral" : "orange"}>
                  {j.status === "approved" ? "Tayang" : j.status === "pending" ? "Menunggu Moderasi" : j.status === "revision" ? "Perlu Revisi" : j.status === "rejected" ? "Ditolak" : j.status === "draft" ? "Draf" : j.status}
                </Badge>
              </div>
            ))}
          </div>
        )}
      </section>

      <section className="card-base overflow-hidden">
        <div className="flex items-center justify-between border-b border-line px-5 py-4">
          <h2 className="font-heading text-base font-bold text-brand-navy">Lamaran Terbaru</h2>
          <Link href="/employer/kandidat" className="inline-flex items-center gap-1 text-xs font-semibold text-brand-primary hover:underline">Lihat kandidat <ArrowRight className="h-3.5 w-3.5" /></Link>
        </div>
        {apps.length === 0 ? (
          <div className="p-6"><EmptyState title="Belum ada lamaran masuk" description="Lamaran dari pencari kerja akan tampil di sini." /></div>
        ) : (
          <div className="divide-y divide-line">
            {apps.slice(0, 5).map((a) => {
              const p = profile.find((x) => x.userId === a.userId);
              const j = jobs.find((x) => x.id === a.jobId);
              return (
                <div key={a.id} className="flex flex-wrap items-center justify-between gap-3 px-5 py-4">
                  <div>
                    <p className="text-sm font-bold text-brand-navy">{p?.fullName ?? "Pencari Kerja"}</p>
                    <p className="mt-0.5 text-xs text-ink-secondary">{j?.title} · {formatShortDate(a.createdAt)}</p>
                  </div>
                  <Badge variant={a.status === "diterima" ? "success" : a.status === "ditolak" ? "danger" : "primary"}>{APPLICATION_STATUS_LABELS[a.status]}</Badge>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {verifications.length > 0 && (
        <div className="card-base flex items-center gap-3 p-5 text-xs text-ink-secondary">
          <Building2 className="h-5 w-5 shrink-0 text-brand-primary" />
          <span>Riwayat verifikasi terakhir: <strong className="text-brand-navy">{verifications[0].status === "pending" ? "Menunggu pemeriksaan admin" : verifications[0].status === "approved" ? "Disetujui" : verifications[0].status === "revision" ? "Perlu perbaikan" : "Ditolak"}</strong> · {formatShortDate(verifications[0].createdAt)}</span>
        </div>
      )}
    </div>
  );
}
