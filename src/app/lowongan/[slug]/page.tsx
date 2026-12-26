export const dynamic = "force-dynamic";

import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  Briefcase,
  CalendarClock,
  CheckCircle2,
  Clock,
  Globe,
  GraduationCap,
  MapPin,
  ShieldAlert,
  Wallet,
} from "lucide-react";
import { SiteShell } from "@/components/layout/site-shell";
import { Badge, DemoBadge, VerifiedBadge } from "@/components/ui/badge";
import { CompanyAvatar, JobCard } from "@/components/jobs/job-card";
import { JobDetailActions } from "@/components/jobs/job-detail-actions";
import { JsonLd } from "@/components/seo/json-ld";
import { getCurrentUser } from "@/lib/auth";
import {getDb, preloadDb } from "@/lib/db";
import { getCompanyById, getJobBySlug, getRelatedJobs } from "@/lib/queries";
import { breadcrumbJsonLd, pageMetadata } from "@/lib/seo";
import { formatDate, formatSalaryRange, isExpired, timeAgo } from "@/lib/utils";

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const job = getJobBySlug(slug);
  if (!job || job.status !== "approved") {
    return pageMetadata({ title: "Lowongan tidak ditemukan", description: "Lowongan tidak ditemukan atau sudah ditutup di LokerSumbarHub.", path: `/lowongan/${slug}`, noIndex: true });
  }
  const company = getCompanyById(job.companyId);
  return pageMetadata({
    path: `/lowongan/${slug}`,
    title: `${job.title} di ${company?.name ?? "Perusahaan"} — ${job.location}`,
    description: job.description.slice(0, 155),
  });
}

export default async function JobDetailPage({ params }: Props) {
  await preloadDb();
  const { slug } = await params;
  const job = getJobBySlug(slug);
  if (!job) notFound();
  const db = getDb();
  const company = getCompanyById(job.companyId);
  const category = db.categories.find((c) => c.id === job.categoryId);
  const locationInfo = db.locations.find((l) => l.name === job.location);
  const user = await getCurrentUser();
  const canPreview = Boolean(
    user && (user.role === "admin" || (user.role === "employer" && company?.ownerId === user.id)),
  );
  if (job.status !== "approved" && !canPreview) notFound();
  const saved = user ? db.savedJobs.some((s) => s.userId === user.id && s.jobId === job.id) : false;
  const applicationsCount = user ? db.applications.filter((a) => a.userId === user.id && a.jobId === job.id).length : 0;
  const resumes = user ? db.resumes.filter((r) => r.userId === user.id) : [];
  const related = getRelatedJobs(job);
  const companyJobs = company ? db.jobs.filter((j) => j.companyId === company.id && j.status === "approved" && !isExpired(j.deadline) && j.id !== job.id).slice(0, 3) : [];
  const expired = isExpired(job.deadline) || job.status !== "approved";

  const jsonLd = [
    {
      "@context": "https://schema.org",
      "@type": "JobPosting",
      title: job.title,
      description: job.description,
      datePosted: job.publishedAt,
      validThrough: job.deadline,
      employmentType: job.employmentType.toUpperCase().replace(" ", "_"),
      hiringOrganization: { "@type": "Organization", name: company?.name },
      jobLocation: { "@type": "Place", address: { "@type": "PostalAddress", addressLocality: job.location, addressRegion: "Sumatera Barat", addressCountry: "ID" } },
    },
    breadcrumbJsonLd([
      { name: "Beranda", path: "/" },
      { name: "Cari Lowongan", path: "/lowongan" },
      { name: job.title },
    ]),
  ];

  return (
    <SiteShell>
      <JsonLd data={jsonLd} />
      <div className="border-b border-line bg-brand-pale py-8">
        <div className="container-main">
          <Link href="/lowongan" className="inline-flex items-center gap-1.5 text-xs font-semibold text-brand-primary hover:underline">
            <ArrowLeft className="h-4 w-4" /> Kembali ke Cari Lowongan
          </Link>
          <div className="mt-5 flex flex-col gap-5 lg:flex-row lg:items-start lg:justify-between">
            <div className="flex items-start gap-4">
              <CompanyAvatar name={company?.name ?? "Perusahaan"} className="h-16 w-16 text-lg" />
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  {expired && <Badge variant="danger">Lowongan Ditutup</Badge>}
                  {job.featured && <Badge variant="orange">Unggulan</Badge>}
                  {job.isDemo && <DemoBadge />}
                </div>
                <h1 className="mt-2 font-heading text-2xl font-extrabold text-brand-navy sm:text-3xl">{job.title}</h1>
                <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-sm text-ink-secondary">
                  <Link href={company ? `/perusahaan/${company.slug}` : "/perusahaan"} className="font-semibold text-brand-primary hover:underline">
                    {company?.name ?? "Perusahaan"}
                  </Link>
                  {company?.verified && <VerifiedBadge />}
                  <span className="inline-flex items-center gap-1"><MapPin className="h-4 w-4" /> {job.location}</span>
                  <span className="inline-flex items-center gap-1"><Clock className="h-4 w-4" /> Diposting {timeAgo(job.publishedAt)}</span>
                </div>
              </div>
            </div>
            <div className="w-full shrink-0 lg:w-auto">
              <JobDetailActions
                job={job}
                saved={saved}
                applicationsCount={applicationsCount}
                resumes={resumes}
                isLoggedIn={Boolean(user)}
                isSeeker={user?.role === "job_seeker"}
              />
            </div>
          </div>
        </div>
      </div>

      <div className="container-main grid gap-8 py-10 lg:grid-cols-[1fr_340px]">
        <div className="space-y-8">
          <section className="card-base p-6 sm:p-8">
            <h2 className="font-heading text-lg font-bold text-brand-navy">Informasi Pekerjaan</h2>
            <div className="mt-5 grid gap-4 sm:grid-cols-2">
              {[
                { Icon: Briefcase, label: "Jenis Pekerjaan", value: job.employmentType },
                { Icon: MapPin, label: "Aturan Kerja", value: job.workArrangement },
                { Icon: GraduationCap, label: "Pendidikan", value: job.education },
                { Icon: Clock, label: "Pengalaman", value: job.experienceLabel ?? `${job.experienceMin} tahun` },
                { Icon: Wallet, label: "Rentang Gaji", value: formatSalaryRange(job.salaryMin, job.salaryMax) },
                { Icon: CalendarClock, label: "Batas Pendaftaran", value: formatDate(job.deadline) },
              ].map(({ Icon, label, value }) => (
                <div key={label} className="flex items-start gap-3 rounded-xl bg-surface-soft p-3.5">
                  <Icon className="mt-0.5 h-5 w-5 shrink-0 text-brand-primary" />
                  <div>
                    <p className="text-[11px] font-semibold uppercase tracking-wide text-ink-muted">{label}</p>
                    <p className="mt-0.5 text-sm font-semibold text-ink">{value}</p>
                  </div>
                </div>
              ))}
            </div>
          </section>

          <section className="card-base p-6 sm:p-8">
            <h2 className="font-heading text-lg font-bold text-brand-navy">Deskripsi Pekerjaan</h2>
            <p className="mt-3 whitespace-pre-line text-sm leading-relaxed text-ink-secondary">{job.description}</p>

            <h3 className="mt-7 font-heading text-base font-bold text-brand-navy">Tanggung Jawab</h3>
            <ul className="mt-3 space-y-2.5">
              {job.responsibilities.map((item, i) => (
                <li key={i} className="flex items-start gap-2.5 text-sm leading-relaxed text-ink-secondary">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-brand-primary" /> {item}
                </li>
              ))}
            </ul>

            <h3 className="mt-7 font-heading text-base font-bold text-brand-navy">Persyaratan</h3>
            <ul className="mt-3 space-y-2.5">
              {job.requirements.map((item, i) => (
                <li key={i} className="flex items-start gap-2.5 text-sm leading-relaxed text-ink-secondary">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-brand-orange" /> {item}
                </li>
              ))}
            </ul>

            {job.skills.length > 0 && (
              <>
                <h3 className="mt-7 font-heading text-base font-bold text-brand-navy">Keterampilan</h3>
                <div className="mt-3 flex flex-wrap gap-2">
                  {job.skills.map((skill) => <Badge key={skill} variant="primary">{skill}</Badge>)}
                </div>
              </>
            )}

            {job.benefits.length > 0 && (
              <>
                <h3 className="mt-7 font-heading text-base font-bold text-brand-navy">Benefit & Fasilitas</h3>
                <ul className="mt-3 space-y-2.5">
                  {job.benefits.map((item, i) => (
                    <li key={i} className="flex items-start gap-2.5 text-sm leading-relaxed text-ink-secondary">
                      <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-success" /> {item}
                    </li>
                  ))}
                </ul>
              </>
            )}

            <div className="mt-7 rounded-xl bg-brand-pale p-4 text-sm text-ink-secondary">
              <p className="font-semibold text-brand-navy">Jadwal & Lokasi Kerja</p>
              <p className="mt-1">{job.workingSchedule} · {job.location}{job.addressDetail ? `, ${job.addressDetail}` : ""}</p>
            </div>
          </section>

          <div className="rounded-card border border-warning/40 bg-[#FFF8E9] p-5">
            <div className="flex items-start gap-3">
              <ShieldAlert className="mt-0.5 h-5 w-5 shrink-0 text-[#B45309]" />
              <div>
                <h3 className="font-heading text-sm font-bold text-[#8A5A00]">Peringatan Anti-Penipuan</h3>
                <p className="mt-1 text-sm leading-relaxed text-[#8A5A00]/90">
                  Jangan pernah membayar biaya pendaftaran atau rekrutmen kepada pihak yang tidak dapat diverifikasi. Periksa identitas perusahaan sebelum membagikan data pribadi.
                </p>
                <Link href="/lapor" className="mt-2 inline-block text-xs font-bold text-danger underline underline-offset-2">Laporkan lowongan ini</Link>
              </div>
            </div>
          </div>
        </div>

        <aside className="space-y-6">
          <div className="card-base p-6">
            <h2 className="font-heading text-base font-bold text-brand-navy">Tentang Perusahaan</h2>
            <div className="mt-4 flex items-center gap-3">
              <CompanyAvatar name={company?.name ?? "Perusahaan"} />
              <div className="min-w-0">
                <Link href={company ? `/perusahaan/${company.slug}` : "/perusahaan"} className="block truncate font-heading text-sm font-bold text-brand-primary hover:underline">
                  {company?.name}
                </Link>
                {company?.verified ? <VerifiedBadge className="mt-1" /> : <Badge variant="neutral" className="mt-1">Belum Terverifikasi</Badge>}
              </div>
            </div>
            <p className="mt-4 text-sm leading-relaxed text-ink-secondary">{company?.description}</p>
            <dl className="mt-5 space-y-3 border-t border-line pt-4 text-xs">
              <div className="flex justify-between gap-3"><dt className="text-ink-muted">Industri</dt><dd className="text-right font-semibold text-ink">{company?.industry}</dd></div>
              <div className="flex justify-between gap-3"><dt className="text-ink-muted">Lokasi</dt><dd className="text-right font-semibold text-ink">{company?.location}</dd></div>
              {company?.website && (
                <div className="flex items-center justify-between gap-3">
                  <dt className="text-ink-muted">Situs</dt>
                  <dd className="inline-flex items-center gap-1 font-semibold text-brand-primary"><Globe className="h-3.5 w-3.5" /> Website</dd>
                </div>
              )}
            </dl>
            {company && (
              <Link href={`/perusahaan/${company.slug}`} className="btn-outline mt-5 w-full py-2.5 text-xs">Lihat Profil Perusahaan</Link>
            )}
          </div>

          {locationInfo && (
            <Link href={`/lokasi/${locationInfo.slug}`} className="card-base block p-5 transition hover:border-brand-primary/35 hover:shadow-lift">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-soft text-brand-primary"><MapPin className="h-5 w-5" /></div>
                <div>
                  <p className="text-xs text-ink-secondary">Jelajahi lowongan di</p>
                  <p className="font-heading text-sm font-bold text-brand-navy">{locationInfo.name}</p>
                </div>
                <ArrowRight className="ml-auto h-4 w-4 text-brand-primary" />
              </div>
            </Link>
          )}

          {category && (
            <Link href={`/kategori/${category.slug}`} className="card-base block p-5 transition hover:border-brand-primary/35 hover:shadow-lift">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-soft text-brand-primary"><Briefcase className="h-5 w-5" /></div>
                <div>
                  <p className="text-xs text-ink-secondary">Kategori</p>
                  <p className="font-heading text-sm font-bold text-brand-navy">{category.name}</p>
                </div>
                <ArrowRight className="ml-auto h-4 w-4 text-brand-primary" />
              </div>
            </Link>
          )}
        </aside>
      </div>

      {related.length > 0 && (
        <section className="bg-surface-soft py-14">
          <div className="container-main">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <h2 className="section-title">Lowongan Serupa</h2>
                <p className="section-subtitle">Berdasarkan kategori, lokasi, dan keterampilan yang relevan.</p>
              </div>
              <Link href="/lowongan" className="inline-flex items-center gap-1.5 text-sm font-semibold text-brand-primary hover:underline">Lihat semua <ArrowRight className="h-4 w-4" /></Link>
            </div>
            <div className="mt-7 grid gap-4 md:grid-cols-2">
              {related.map((item) => (
                <JobCard key={item.id} job={item} company={getCompanyById(item.companyId) ?? undefined} categoryName={category?.name} />
              ))}
            </div>
          </div>
        </section>
      )}

      {companyJobs.length > 0 && (
        <section className="py-12">
          <div className="container-main">
            <h2 className="font-heading text-xl font-bold text-brand-navy">Lowongan Lain dari {company?.name}</h2>
            <div className="mt-5 grid gap-4 md:grid-cols-2">
              {companyJobs.map((item) => <JobCard key={item.id} job={item} company={company ?? undefined} />)}
            </div>
          </div>
        </section>
      )}
    </SiteShell>
  );
}
