import type { Metadata } from "next";
import Image from "next/image";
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
  TrendingUp,
  Truck,
  Users,
  Wrench,
} from "lucide-react";
import { SiteShell } from "@/components/layout/site-shell";
import { Logo } from "@/components/brand/logo";
import { JobCard, CompanyAvatar } from "@/components/jobs/job-card";
import { JobSearchBar } from "@/components/jobs/job-search-bar";
import { JsonLd } from "@/components/seo/json-ld";
import { breadcrumbJsonLd, pageMetadata } from "@/lib/seo";
import { Badge, VerifiedBadge } from "@/components/ui/badge";
import { getDb, preloadDb } from "@/lib/db";
import { getActiveBotProfile } from "@/lib/bot-profile";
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
  image: "/og-lokersumbarhub.webp",
  imageAlt: "LokerSumbarHub — Temukan Peluang, Bangun Karier",
});

export const dynamic = "force-dynamic";

export default async function LokerHomePage() {
  await preloadDb();
  const bot = await getActiveBotProfile();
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
      <section className="border-b border-line bg-brand-pale">
        <div className="container-main grid items-center gap-8 pb-12 pt-10 lg:grid-cols-[1.05fr_0.95fr] lg:pb-16 lg:pt-14">
          <div>
            <p className="text-sm font-semibold text-brand-primary">LokerSumbarHub by SUMBARHUB</p>
            <h1 className="mt-4 font-heading text-3xl font-bold leading-tight text-brand-navy sm:text-4xl lg:text-5xl">
              {db.settings.heroHeadline}
            </h1>
            <p className="mt-4 max-w-xl text-base leading-relaxed text-ink-secondary">
              {db.settings.heroSubtext}
            </p>
            <div className="mt-6 flex flex-wrap items-center gap-3">
              <Link href="/lowongan" className="btn-primary px-6 py-3.5">
                Cari Lowongan <ArrowRight className="h-4 w-4" />
              </Link>
              <Link href="/register?type=employer" className="btn-outline px-6 py-3.5">
                Pasang Lowongan
              </Link>
            </div>
            <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-ink-secondary">
              <span className="inline-flex items-center gap-1.5"><BadgeCheck className="h-4 w-4 text-success" /> Moderasi lowongan</span>
              <span className="inline-flex items-center gap-1.5"><MapPin className="h-4 w-4 text-brand-primary" /> 19 kabupaten/kota</span>
              <span className="inline-flex items-center gap-1.5"><ShieldCheck className="h-4 w-4 text-brand-primary" /> Waspada lowongan palsu</span>
            </div>
          </div>
          <div className="mx-auto w-full max-w-[580px] overflow-hidden rounded-2xl">
            <Image
              src="/images/sumbarhub/ilustrasi-rekrutmen-karier-bernuansa-minangkabau.webp"
              alt="Ilustrasi rekrutmen karier LokerSumbarHub bernuansa Minangkabau"
              width={1400}
              height={876}
              priority
              className="h-auto w-full"
            />
          </div>
        </div>

        <div className="container-main pb-12 lg:pb-16">
          <div className="grid items-center gap-6 lg:grid-cols-[minmax(0,1fr)_232px]">
            <div>
              <div className="mb-4 flex flex-wrap items-end justify-between gap-2">
                <h2 className="font-heading text-lg font-bold text-brand-navy">Cari berdasarkan lokasi atau bidang</h2>
                <span className="text-sm text-ink-secondary">Pilih yang sesuai dengan kebutuhan Anda</span>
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
            <div className="hidden justify-center rounded-2xl border border-line bg-[#F5F9FF] p-3 lg:flex">
              <Image
                src="/images/sumbarhub/job-search-essentials-illustration.webp"
                alt="Perlengkapan penting untuk mencari pekerjaan: koper, CV, lokasi, dan kaca pembesar"
                width={420}
                height={315}
                sizes="232px"
                className="h-auto w-full max-w-[200px] object-contain"
              />
            </div>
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
          {bot?.promoEnabled && (
            <p className="mt-4 text-center text-[11px] text-ink-muted">
              Data langsung dari database · Profil aktif: {bot.brand}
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
          <div className="overflow-hidden rounded-card bg-brand-navy p-6 sm:p-8">
            <div className="relative flex flex-wrap items-end justify-between gap-4">
              <div>
                <p className="mb-2 text-sm font-semibold text-brand-light">Lowongan pilihan</p>
                <h2 className="font-heading text-2xl font-bold text-white sm:text-3xl">Lowongan Unggulan</h2>
                <p className="mt-2 max-w-xl text-base leading-relaxed text-brand-light/85">Lowongan ini ditampilkan agar lebih mudah ditemukan. Periksa kualifikasi dan batas pendaftaran sebelum melamar.</p>
              </div>
              <Link href="/lowongan?sort=relevansi" className="inline-flex min-h-11 items-center gap-1.5 text-sm font-semibold text-white underline-offset-4 hover:underline">
                Lihat semua lowongan unggulan <ArrowRight className="h-4 w-4" />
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

      {bot && (
        <section className="border-y border-line bg-brand-pale py-16">
          <div className="container-main">
            <div className="card-base p-6 sm:p-8">
              <p className="text-xs font-bold uppercase tracking-wider text-brand-orange">Informasi Resmi Bot Telegram</p>
              <h2 className="section-title mt-2">{bot.brand}</h2>
              <p className="mt-3 whitespace-pre-line text-sm leading-relaxed text-ink-secondary">{bot.promoMessage}</p>
              <div className="mt-6 flex flex-wrap items-center gap-3">
                <a href={`https://wa.me/${bot.promoWhatsapp}`} target="_blank" rel="noopener noreferrer" className="btn-primary px-5 py-3">
                  Chat WhatsApp
                </a>
                <a href={bot.promoInstagramUrl} target="_blank" rel="noopener noreferrer" className="btn-outline px-5 py-3">
                  Instagram
                </a>
                {bot.promoCtaUrl && (
                  <a href={bot.promoCtaUrl} target="_blank" rel="noopener noreferrer" className="btn-outline px-5 py-3">
                    Tautan Resmi
                  </a>
                )}
              </div>
            </div>
          </div>
        </section>
      )}

      <section className="border-y border-line bg-brand-pale py-14">
        <div className="container-main flex flex-col items-start gap-6 rounded-2xl border border-brand-light bg-white p-6 shadow-soft md:flex-row md:items-center md:p-8">
          <Image
            src="/images/sumbarhub/trust-and-verification-shield.webp"
            alt="Perisai verifikasi untuk membantu mengenali perusahaan yang telah diperiksa"
            width={128}
            height={85}
            sizes="112px"
            className="h-auto w-20 shrink-0 object-contain sm:w-28"
          />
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
          <div className="w-full max-w-sm rounded-2xl border border-white/15 bg-white/5 p-3 text-brand-light">
            <Image
              src="/images/hero/loker-hero.webp"
              alt="Ilustrasi rekrutmen dan pencarian kerja di LokerSumbarHub"
              width={1400}
              height={876}
              sizes="(max-width: 1024px) 90vw, 360px"
              className="h-auto w-full rounded-xl object-contain"
            />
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
