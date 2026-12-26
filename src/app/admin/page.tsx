export const dynamic = "force-dynamic";

import Link from "next/link";
import { ArrowRight, Briefcase, Building2, FileWarning, Flag, ShieldCheck, Users } from "lucide-react";
import { StatCard } from "@/components/dashboard/stat-card";
import { Badge } from "@/components/ui/badge";
import {getDb, preloadDb } from "@/lib/db";
import { formatShortDate } from "@/lib/utils";

export default async function AdminOverview() {
  await preloadDb();
  const db = getDb();
  const pendingJobs = db.jobs.filter((j) => j.status === "pending");
  const pendingCompanies = db.companies.filter((c) => c.verificationStatus === "pending");
  const newReports = db.reports.filter((r) => r.status === "new" || r.status === "reviewing");

  return (
    <div className="space-y-8">
      <div className="rounded-2xl bg-gradient-to-r from-brand-primary to-brand-navy p-6 text-white sm:p-8">
        <p className="text-xs font-semibold uppercase tracking-wider text-brand-light">Ringkasan Platform</p>
        <h2 className="mt-1 font-heading text-2xl font-bold">Kelola LokerSumbarHub</h2>
        <p className="mt-2 text-sm text-brand-light/85">Pantau moderasi lowongan, verifikasi perusahaan, pengguna, dan laporan keamanan.</p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Pengguna Terdaftar" value={db.users.length} icon={Users} />
        <StatCard label="Perusahaan" value={db.companies.length} icon={Building2} hint={`${pendingCompanies.length} menunggu verifikasi`} />
        <StatCard label="Lowongan Aktif" value={db.jobs.filter((j) => j.status === "approved").length} icon={Briefcase} hint={`${pendingJobs.length} menunggu moderasi`} accent="orange" />
        <StatCard label="Laporan Terbuka" value={newReports.length} icon={Flag} accent="danger" />
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <section className="card-base overflow-hidden">
          <div className="flex items-center justify-between border-b border-line px-5 py-4">
            <h2 className="font-heading text-base font-bold text-brand-navy">Antrean Moderasi Lowongan</h2>
            <Link href="/admin/moderation" className="inline-flex items-center gap-1 text-xs font-semibold text-brand-primary hover:underline">Proses <ArrowRight className="h-3.5 w-3.5" /></Link>
          </div>
          {pendingJobs.length === 0 ? (
            <p className="px-5 py-6 text-xs text-ink-secondary">Tidak ada lowongan yang menunggu moderasi.</p>
          ) : (
            <div className="divide-y divide-line">
              {pendingJobs.slice(0, 5).map((j) => (
                <div key={j.id} className="flex items-center justify-between gap-3 px-5 py-3.5">
                  <div className="min-w-0">
                    <p className="truncate text-sm font-bold text-brand-navy">{j.title}</p>
                    <p className="text-xs text-ink-secondary">{db.companies.find((c) => c.id === j.companyId)?.name} · {formatShortDate(j.createdAt)}</p>
                  </div>
                  <Badge variant="orange">Pending</Badge>
                </div>
              ))}
            </div>
          )}
        </section>

        <section className="card-base overflow-hidden">
          <div className="flex items-center justify-between border-b border-line px-5 py-4">
            <h2 className="font-heading text-base font-bold text-brand-navy">Verifikasi Perusahaan</h2>
            <Link href="/admin/perusahaan" className="inline-flex items-center gap-1 text-xs font-semibold text-brand-primary hover:underline">Tinjau <ArrowRight className="h-3.5 w-3.5" /></Link>
          </div>
          {pendingCompanies.length === 0 ? (
            <p className="px-5 py-6 text-xs text-ink-secondary">Tidak ada permintaan verifikasi baru.</p>
          ) : (
            <div className="divide-y divide-line">
              {pendingCompanies.slice(0, 5).map((c) => (
                <div key={c.id} className="flex items-center justify-between gap-3 px-5 py-3.5">
                  <div className="min-w-0">
                    <p className="truncate text-sm font-bold text-brand-navy">{c.name}</p>
                    <p className="text-xs text-ink-secondary">{c.location} · {c.industry}</p>
                  </div>
                  <Badge variant="orange">Menunggu</Badge>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <Link href="/admin/laporan" className="card-base flex items-center gap-3.5 p-5 hover:border-brand-primary/35 hover:shadow-lift">
          <FileWarning className="h-5 w-5 text-danger" /><div><p className="font-heading text-sm font-bold text-brand-navy">Laporan Masuk</p><p className="text-xs text-ink-secondary">Tindak lanjuti laporan penipuan</p></div>
        </Link>
        <Link href="/admin/artikel" className="card-base flex items-center gap-3.5 p-5 hover:border-brand-primary/35 hover:shadow-lift">
          <ShieldCheck className="h-5 w-5 text-brand-primary" /><div><p className="font-heading text-sm font-bold text-brand-navy">Artikel & Edukasi</p><p className="text-xs text-ink-secondary">Kelola konten karier</p></div>
        </Link>
        <Link href="/admin/logs" className="card-base flex items-center gap-3.5 p-5 hover:border-brand-primary/35 hover:shadow-lift">
          <Users className="h-5 w-5 text-brand-orange" /><div><p className="font-heading text-sm font-bold text-brand-navy">Audit Logs</p><p className="text-xs text-ink-secondary">Riwayat tindakan administrator</p></div>
        </Link>
      </div>
    </div>
  );
}
