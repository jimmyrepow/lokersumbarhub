import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowRight,
  BadgeCheck,
  Briefcase,
  Building2,
  Calculator,
  FileText,
  Factory,
  GraduationCap,
  Headphones,
  HeartPulse,
  Hotel,
  Landmark,
  Laptop,
  MapPin,
  Megaphone,
  ShieldCheck,
  Sparkles,
  TrendingUp,
  Truck,
  Users,
  Wrench,
} from "lucide-react";
import { SiteShell } from "@/components/layout/site-shell";
import { Logo } from "@/components/brand/logo";
import { RumahGadangIllustration } from "@/components/illustrations/rumah-gadang";
import { JobCard, CompanyAvatar } from "@/components/jobs/job-card";
import { JobSearchBar } from "@/components/jobs/job-search-bar";
import { JsonLd } from "@/components/seo/json-ld";
import { breadcrumbJsonLd, pageMetadata } from "@/lib/seo";
import { Badge, DemoBadge, VerifiedBadge } from "@/components/ui/badge";
import { getDb } from "@/lib/db";
import {
  getActiveCountByCategory,
  getActiveCountByLocation,
  getPlatformStats,
  getPublishedArticles,
  getPublicCompanies,
} from "@/lib/queries";
import { formatShortDate } from "@/lib/utils";

const categoryIcons: Record<string, typeof FileText> = {
  FileText,
  Calculator,
  Laptop,
  GraduationCap,
  HeartPulse,
  Hotel,
  Megaphone,
  Wrench,
  Truck,
  Factory,
  Headphones,
  Landmark,
};

export const metadata: Metadata = pageMetadata({
  path: "/loker",
  title: "Loker Sumbar - Lowongan Kerja Padang dan Sumatera Barat",
  description:
    "LokerSumbarHub by SUMBARHUB: cari lowongan kerja, informasi karier, dan peluang kerja di Padang serta seluruh kabupaten/kota Sumatera Barat.",
});

export default function LokerHomePage() {
  const db = getDb();
  const stats = getPlatformStats();
  const activeJobs = db.jobs.filter((j) => j.status === "approved" && new Date(j.deadline).getTime() > Date.now());
  const latestJobs = [...activeJobs]
    .sort((a, b) => new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime())
    .slice(0, 6);
  const featuredJobs = activeJobs.filter((j) => j.featured).slice(0, 4);
  const companyMap = new Map(db.companies.map((c) => [c.id, c]));
  const categoryMap = new Map(db.categories.map((c) => [c.id, c]));
  const countsByCategory = getActiveCountByCategory();
  const countsByLocation = getActiveCountByLocation();
  const companies = getPublicCompanies().slice(0, 6);
  const articles = getPublishedArticles().slice(0, 3);

  const statCards = [
    { label: "Total Lowongan Aktif", value: stats.activeJobs, icon: Briefcase, color: "bg-brand-soft text-brand-primary" },
    { label: "Perusahaan Terdaftar", value: stats.companies, icon: Building2, color: "bg-[#FEF3C7] text-[#B45309]" },
    { label: "Pencari Kerja", value: stats.jobSeekers, icon: Users, color: "bg-[#E7F7F0] text-success" },
    { label: "Lowongan Baru Minggu Ini", value: stats.newThisWeek, icon: TrendingUp, color: "bg-brand-soft text-brand-primary" },
  ];

  return (
    <SiteShell>
      <JsonLd data={breadcrumbJsonLd([{ name: "Beranda", path: "/" }, { name: "LokerSumbarHub" }])} />
      <section className="relative overflow-hidden bg-gradient-to-b from-brand-pale via-white to-surface-soft">
        <div className="pointer-events-none absolute -right-32 -top-24 h-96 w-96 rounded-full bg-brand-light/30 blur-3xl" />
        <div className="pointer-events-none absolute -left-24 top-64 h-72 w-72 rounded-full bg-brand-orange/10 blur-3xl" />

        <div className="container-main relative grid items-center gap-10 pb-14 pt-12 lg:grid-cols-[1.05fr_0.95fr] lg:pb-20 lg:pt-16">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full border border-brand-light bg-white px-3.5 py-1.5 text-xs font-semibold text-brand-primary shadow-soft">
              <Sparkles className="h-3.5 w-3.5 text-brand-orange" />
              LokerSumbarHub by SUMBARHUB · Job Portal Sumatera Barat
            </div>
            <h1 className="mt-5 font-heading text-[34px] font-extrabold leading-[1.15] text-brand-navy sm:text-[44px] lg:text-[52px]">
              {db.settings.heroHeadline}
            </h1>
            <p className="mt-5 max-w-xl text-base leading-relaxed text-ink-secondary sm:text-lg">
              {db.settings.heroSubtext}
            </p>
            <div className="mt-7 flex flex-wrap items-center gap-3">
              <Link href="/lowongan" className="btn-primary px-6 py-3.5">
                Cari Lowongan <ArrowRight className="h-4 w-4" />
              </Link>
              <Link href="/register?type=employer" className="btn-outline px-6 py-3.5">
                Pasang Lowongan
              </Link>
            </div>
            <div className="mt-7 flex flex-wrap items-center gap-x-6 gap-y-2 text-xs font-medium text-ink-secondary">
              <span className="inline-flex items-center gap-1.5"><BadgeCheck className="h-4 w-4 text-success" /> Moderasi lowongan</span>
              <span className="inline-flex items-center gap-1.5"><MapPin className="h-4 w-4 text-brand-primary" /> 19 Kabupaten/Kota</span>
              <span className="inline-flex items-center gap-1.5"><ShieldCheck className="h-4 w-4 text-brand-orange" /> Anti penipuan kerja</span>
            </div>
          </div>
          <div className="mx-auto w-full max-w-[580px]">
            <RumahGadangIllustration />
          </div>
        </div>

        <div className="container-main relative -mt-4 pb-14 lg:pb-20">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="font-heading text-sm font-bold uppercase tracking-wider text-brand-navy">Mulai pencarianmu</h2>
            <span className="text-xs text-ink-secondary">Temukan peluang sesuai lokasi dan keahlianmu</span>
          </div>
          <JobSearchBar />
          <div className="mt-4 flex flex-wrap items-center gap-2 text-xs text-ink-secondary">
            <span>Populer:</span>
            {[
              { label: "Loker Padang", href: "/lowongan?location=kota-padang" },
              { label: "Loker Bukittinggi", href: "/lowongan?location=kota-bukittinggi" },
              { label: "Administrasi", href: "/lowongan?category=administrasi" },
              { label: "Fresh Graduate", href: "/lowongan?experience=0" },
              { label: "Remote", href: "/lowongan?workArrangement=remote" },
            ].map((tag) => (
              <Link key={tag.label} href={tag.href} className="rounded-lg border border-line bg-white px-2.5 py-1 font-medium text-ink hover:border-brand-primary hover:text-brand-primary">
                {tag.label}
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="border-y border-line bg-white py-12">
        <div className="container-main">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {statCards.map(({ label, value, icon: Icon, color }) => (
              <div key={label} className="card-base flex items-center gap-4 p-5">
                <div className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl ${color}`}>
                  <Icon className="h-6 w-6" />
                </div>
                <div>
                  <p className="font-sans text-2xl font-semibold tabular-nums text-brand-navy">{value.toLocaleString("id-ID")}</p>
                  <p className="mt-0.5 text-xs font-medium text-ink-secondary">{label}</p>
                </div>
              </div>
            ))}
          </div>
          {stats.isDemoDataset && (
            <p className="mt-4 text-center text-[11px] text-ink-muted">
              Angka di atas dihitung langsung dari data yang tersedia di database (mode demo). Statistik produksi akan menampilkan data terverifikasi sungguhan.
            </p>
          )}
        </div>
      </section>

      <section className="py-16 sm:py-20">
        <div className="container-main">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-brand-orange">Kategori Populer</span>
              <h2 className="section-title mt-2">Jelajahi Bidang Pekerjaan</h2>
              <p className="section-subtitle">Pilih kategori yang sesuai dengan keahlian dan minat kariermu.</p>
            </div>
            <Link href="/lowongan" className="inline-flex items-center gap-1.5 text-sm font-semibold text-brand-primary hover:underline">
              Lihat semua lowongan <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
          <div className="mt-8 grid gap-3.5 sm:grid-cols-2 lg:grid-cols-4">
            {db.categories.map((category) => {
              const Icon = categoryIcons[category.icon] ?? FileText;
              const count = countsByCategory[category.id] ?? 0;
              return (
                <Link
                  key={category.id}
                  href={`/kategori/${category.slug}`}
                  className="card-base group flex items-start gap-3.5 p-4 transition-all hover:-translate-y-0.5 hover:border-brand-primary/35 hover:shadow-lift"
                >
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-brand-soft text-brand-primary transition-colors group-hover:bg-brand-primary group-hover:text-white">
                    <Icon className="h-5 w-5" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <h3 className="font-heading text-sm font-bold text-brand-navy group-hover:text-brand-primary">{category.name}</h3>
                    <p className="mt-1 text-xs text-ink-secondary">{count} lowongan aktif</p>
                  </div>
                  <ArrowRight className="h-4 w-4 shrink-0 text-ink-muted transition-transform group-hover:translate-x-0.5 group-hover:text-brand-primary" />
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      <section className="bg-surface-soft py-16 sm:py-20">
        <div className="container-main">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-brand-orange">Lowongan Terbaru</span>
              <h2 className="section-title mt-2">Peluang Kerja Terbaru di Sumbar</h2>
              <p className="section-subtitle">Lowongan yang baru dipublikasikan dan masih menerima lamaran.</p>
            </div>
            <Link href="/lowongan" className="inline-flex items-center gap-1.5 text-sm font-semibold text-brand-primary hover:underline">
              Lihat semua <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
          <div className="mt-8 grid gap-4 md:grid-cols-2">
            {latestJobs.map((job) => (
              <JobCard key={job.id} job={job} company={companyMap.get(job.companyId)} categoryName={categoryMap.get(job.categoryId)?.name} />
            ))}
          </div>
        </div>
      </section>

      <section className="py-16 sm:py-20">
        <div className="container-main">
          <div className="relative overflow-hidden rounded-2xl bg-brand-navy p-6 sm:p-10">
            <div className="pointer-events-none absolute -right-20 -top-20 h-72 w-72 rounded-full bg-brand-primary/40 blur-3xl" />
            <div className="relative flex flex-wrap items-end justify-between gap-4">
              <div>
                <Badge variant="orange" className="mb-3"><Sparkles className="h-3 w-3" /> Sorotan</Badge>
                <h2 className="font-heading text-2xl font-bold text-white sm:text-3xl">Lowongan Unggulan</h2>
                <p className="mt-2 max-w-xl text-sm text-brand-light/85">Pilihan peluang yang ditampilkan lebih menonjol untuk membantumu menemukan posisi yang tepat lebih cepat.</p>
              </div>
              <Link href="/lowongan?sort=relevansi" className="inline-flex items-center gap-1.5 text-sm font-semibold text-brand-orange hover:underline">
                Jelajahi unggulan <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
            <div className="relative mt-7 grid gap-4 md:grid-cols-2">
              {featuredJobs.map((job) => (
                <JobCard key={job.id} job={job} company={companyMap.get(job.companyId)} categoryName={categoryMap.get(job.categoryId)?.name} featured className="border-white/20" />
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="bg-surface-soft py-16 sm:py-20">
        <div className="container-main">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-brand-orange">Jelajahi Wilayah</span>
              <h2 className="section-title mt-2">Lowongan berdasarkan Kabupaten / Kota</h2>
              <p className="section-subtitle">Cari peluang kerja di seluruh 19 kabupaten dan kota di Sumatera Barat.</p>
            </div>
            <Link href="/lowongan" className="inline-flex items-center gap-1.5 text-sm font-semibold text-brand-primary hover:underline">
              Semua lokasi <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
          <div className="mt-8 grid grid-cols-1 gap-3 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
            {db.locations.map((loc) => (
              <Link
                key={loc.id}
                href={`/lokasi/${loc.slug}`}
                className="card-base group flex items-center justify-between gap-3 px-4 py-3.5 transition-all hover:border-brand-primary/35 hover:shadow-lift"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-brand-pale text-brand-primary">
                    <MapPin className="h-4 w-4" />
                  </div>
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-brand-navy group-hover:text-brand-primary">{loc.name}</p>
                    <p className="text-[11px] text-ink-secondary">{countsByLocation[loc.name] ?? 0} lowongan aktif</p>
                  </div>
                </div>
                <ArrowRight className="h-4 w-4 shrink-0 text-ink-muted group-hover:text-brand-primary" />
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="py-16 sm:py-20">
        <div className="container-main">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-brand-orange">Direktori Perusahaan</span>
              <h2 className="section-title mt-2">Perusahaan di LokerSumbarHub</h2>
              <p className="section-subtitle">Kenali perusahaan sebelum melamar. Status terverifikasi hanya diberikan setelah pemeriksaan admin.</p>
            </div>
            <Link href="/perusahaan" className="inline-flex items-center gap-1.5 text-sm font-semibold text-brand-primary hover:underline">
              Lihat semua perusahaan <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {companies.map((company) => (
              <Link key={company.id} href={`/perusahaan/${company.slug}`} className="card-base group flex flex-col p-5 transition-all hover:border-brand-primary/35 hover:shadow-lift">
                <div className="flex items-start gap-3.5">
                  <CompanyAvatar name={company.name} />
                  <div className="min-w-0 flex-1">
                    <h3 className="font-heading text-sm font-bold leading-snug text-brand-navy group-hover:text-brand-primary">{company.name}</h3>
                    <p className="mt-1 text-xs text-ink-secondary">{company.industry}</p>
                  </div>
                </div>
                <div className="mt-3 flex flex-wrap items-center gap-2">
                  {company.verified ? <VerifiedBadge /> : <Badge variant="neutral">Belum Terverifikasi</Badge>}
                  {company.isDemo && <DemoBadge />}
                </div>
                <p className="mt-3 line-clamp-2 text-xs leading-relaxed text-ink-secondary">{company.description}</p>
                <div className="mt-auto flex items-center justify-between border-t border-line pt-4 mt-4 text-xs">
                  <span className="inline-flex items-center gap-1 text-ink-secondary"><MapPin className="h-3.5 w-3.5" /> {company.location}</span>
                  <span className="font-semibold text-brand-primary">{company.activeVacancies} lowongan</span>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="border-y border-line bg-brand-pale py-14">
        <div className="container-main flex flex-col items-start gap-6 rounded-2xl border border-brand-light bg-white p-6 shadow-soft md:flex-row md:items-center md:p-8">
          <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-brand-soft text-brand-primary">
            <ShieldCheck className="h-7 w-7" />
          </div>
          <div className="flex-1">
            <h2 className="font-heading text-lg font-bold text-brand-navy">Cari Kerja dengan Aman</h2>
            <p className="mt-1.5 text-sm leading-relaxed text-ink-secondary">
              Jangan pernah membayar biaya pendaftaran atau rekrutmen kepada pihak yang tidak dapat diverifikasi. Laporkan lowongan mencurigakan agar dapat kami tinjau.
            </p>
          </div>
          <Link href="/lapor" className="btn-outline shrink-0">Lapor Lowongan</Link>
        </div>
      </section>

      <section className="py-16 sm:py-20">
        <div className="container-main">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-brand-orange">Artikel & Tips Karier</span>
              <h2 className="section-title mt-2">Informasi untuk Langkah Kariermu</h2>
              <p className="section-subtitle">Panduan praktis mulai dari membuat CV, wawancara, hingga mencari kerja dengan aman.</p>
            </div>
            <Link href="/artikel" className="inline-flex items-center gap-1.5 text-sm font-semibold text-brand-primary hover:underline">
              Baca semua artikel <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
          <div className="mt-8 grid gap-5 md:grid-cols-3">
            {articles.map((article) => (
              <Link key={article.id} href={`/artikel/${article.slug}`} className="card-base group flex flex-col overflow-hidden transition-all hover:-translate-y-0.5 hover:shadow-lift">
                <div className="flex h-32 items-center justify-center" style={{ backgroundColor: article.coverColor }}>
                  <FileText className="h-10 w-10 text-white/40" />
                </div>
                <div className="flex flex-1 flex-col p-5">
                  <div className="flex items-center gap-2 text-[11px] font-semibold text-brand-primary">
                    <span>{db.articleCategories.find((c) => c.id === article.categoryId)?.name}</span>
                    <span className="text-ink-muted">·</span>
                    <span className="text-ink-secondary">{article.readMinutes} menit baca</span>
                  </div>
                  <h3 className="mt-2 font-heading text-base font-bold leading-snug text-brand-navy group-hover:text-brand-primary">{article.title}</h3>
                  <p className="mt-2 line-clamp-2 text-xs leading-relaxed text-ink-secondary">{article.excerpt}</p>
                  <div className="mt-auto flex items-center justify-between pt-4 mt-4 text-xs text-ink-muted">
                    <span>{formatShortDate(article.publishedAt)}</span>
                    <span className="inline-flex items-center gap-1 font-semibold text-brand-primary">Baca <ArrowRight className="h-3.5 w-3.5" /></span>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="bg-brand-navy py-16 sm:py-20">
        <div className="container-main grid items-center gap-10 lg:grid-cols-[1fr_auto]">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-brand-orange">Untuk Perusahaan & HRD</span>
            <h2 className="mt-2 font-heading text-2xl font-bold text-white sm:text-3xl">{db.settings.employerCtaTitle}</h2>
            <p className="mt-3 max-w-2xl text-sm leading-relaxed text-brand-light/85 sm:text-base">
              Publikasikan lowongan pekerjaan dan jangkau kandidat potensial dari seluruh Sumatera Barat. Kelola lamaran, profil perusahaan, dan proses seleksi dalam satu platform.
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Link href="/register?type=employer" className="btn-orange px-6 py-3.5">Daftarkan Perusahaan</Link>
              <Link href="/employer" className="inline-flex items-center gap-2 rounded-xl border border-white/25 px-5 py-3 text-sm font-semibold text-white transition hover:bg-white/10">
                Dashboard Perusahaan <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>
          <div className="rounded-2xl border border-white/15 bg-white/5 p-6 text-brand-light">
            <Logo light />
            <p className="mt-4 font-heading text-lg font-bold text-white">Temukan Peluang, Bangun Karier.</p>
            <p className="mt-1.5 text-xs leading-relaxed text-brand-light/75">
              Membangun ekosistem ketenagakerjaan yang transparan dan terpercaya untuk Sumatera Barat.
            </p>
          </div>
        </div>
      </section>
    </SiteShell>
  );
}
