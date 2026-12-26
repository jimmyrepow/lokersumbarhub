export const dynamic = "force-dynamic";

import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Globe, Mail, MapPin, Phone, UserRound } from "lucide-react";
import { SiteShell } from "@/components/layout/site-shell";
import { CompanyAvatar, JobCard } from "@/components/jobs/job-card";
import { Badge, DemoBadge, VerifiedBadge } from "@/components/ui/badge";
import {getDb, preloadDb } from "@/lib/db";
import { getCompanyBySlug } from "@/lib/queries";
import { pageMetadata } from "@/lib/seo";
import { formatDate } from "@/lib/utils";

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const company = getCompanyBySlug(slug);
  if (!company) return pageMetadata({ title: "Perusahaan tidak ditemukan", description: "Profil perusahaan tidak ditemukan di LokerSumbarHub.", path: `/perusahaan/${slug}`, noIndex: true });
  return pageMetadata({
    path: `/perusahaan/${slug}`,
    title: `${company.name} — Profil & Lowongan`,
    description: company.description.slice(0, 155),
  });
}

export default async function CompanyDetailPage({ params }: Props) {
  await preloadDb();
  const { slug } = await params;
  const company = getCompanyBySlug(slug);
  if (!company || company.status !== "active") notFound();
  const db = getDb();
  const jobs = db.jobs.filter((j) => j.companyId === company.id && j.status === "approved" && new Date(j.deadline).getTime() > Date.now());
  const categoryMap = new Map(db.categories.map((c) => [c.id, c.name]));

  return (
    <SiteShell>
      <div className="border-b border-line bg-brand-pale py-9">
        <div className="container-main">
          <Link href="/perusahaan" className="inline-flex items-center gap-1.5 text-xs font-semibold text-brand-primary hover:underline">
            <ArrowLeft className="h-4 w-4" /> Kembali ke Direktori Perusahaan
          </Link>
          <div className="mt-5 flex flex-col gap-5 sm:flex-row sm:items-center">
            <CompanyAvatar name={company.name} className="h-20 w-20 text-xl" />
            <div>
              <div className="flex flex-wrap items-center gap-2">
                {company.verified ? <VerifiedBadge /> : <Badge variant="neutral">Belum Terverifikasi</Badge>}
                {company.isDemo && <DemoBadge />}
              </div>
              <h1 className="mt-2 font-heading text-2xl font-extrabold text-brand-navy sm:text-3xl">{company.name}</h1>
              <p className="mt-1 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-ink-secondary">
                <span>{company.industry}</span>
                <span className="inline-flex items-center gap-1"><MapPin className="h-4 w-4" /> {company.location}</span>
                <span className="font-semibold text-brand-primary">{jobs.length} lowongan aktif</span>
              </p>
            </div>
          </div>
        </div>
      </div>

      <div className="container-main grid gap-8 py-10 lg:grid-cols-[1fr_320px]">
        <div className="space-y-8">
          <section className="card-base p-6 sm:p-8">
            <h2 className="font-heading text-lg font-bold text-brand-navy">Tentang Perusahaan</h2>
            <p className="mt-3 whitespace-pre-line text-sm leading-relaxed text-ink-secondary">{company.description}</p>
          </section>

          <section>
            <h2 className="font-heading text-lg font-bold text-brand-navy">Lowongan Aktif ({jobs.length})</h2>
            {jobs.length > 0 ? (
              <div className="mt-4 grid gap-4">
                {jobs.map((job) => (
                  <JobCard key={job.id} job={job} company={company} categoryName={categoryMap.get(job.categoryId)} />
                ))}
              </div>
            ) : (
              <div className="card-base mt-4 p-8 text-center text-sm text-ink-secondary">Belum ada lowongan aktif dari perusahaan ini saat ini.</div>
            )}
          </section>
        </div>

        <aside className="card-base h-fit p-6">
          <h2 className="font-heading text-base font-bold text-brand-navy">Informasi Perusahaan</h2>
          <ul className="mt-4 space-y-3.5 text-sm text-ink-secondary">
            <li className="flex items-start gap-2.5"><MapPin className="mt-0.5 h-4 w-4 shrink-0 text-brand-primary" /> {company.address}</li>
            <li className="flex items-center gap-2.5"><Phone className="h-4 w-4 shrink-0 text-brand-primary" /> {company.phone}</li>
            <li className="flex items-center gap-2.5"><UserRound className="h-4 w-4 shrink-0 text-brand-primary" /> {company.picName}</li>
            {company.website && <li className="flex items-center gap-2.5"><Globe className="h-4 w-4 shrink-0 text-brand-primary" /> {company.website}</li>}
            <li className="flex items-center gap-2.5"><Mail className="h-4 w-4 shrink-0 text-brand-primary" /> Terdaftar {formatDate(company.createdAt)}</li>
          </ul>
          <div className="mt-5 rounded-xl bg-surface-soft p-3.5 text-xs leading-relaxed text-ink-secondary">
            {company.verified
              ? "Perusahaan ini telah melalui pemeriksaan verifikasi oleh administrator."
              : "Perusahaan ini belum terverifikasi. Pastikan identitas dan detail lowongan sebelum melamar."}
          </div>
        </aside>
      </div>
    </SiteShell>
  );
}
