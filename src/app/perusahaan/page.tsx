import { preloadDb } from "@/lib/db";
export const dynamic = "force-dynamic";

import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Building2, MapPin, Search } from "lucide-react";
import { SiteShell } from "@/components/layout/site-shell";
import { CompanyAvatar } from "@/components/jobs/job-card";
import { Badge, DemoBadge, VerifiedBadge } from "@/components/ui/badge";
import { EmptyState } from "@/components/ui/empty-state";
import { getPublicCompanies } from "@/lib/queries";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  path: "/perusahaan",
  title: "Direktori Perusahaan Sumatera Barat",
  description: "Jelajahi direktori perusahaan di LokerSumbarHub, lihat industri, lokasi, status verifikasi, dan lowongan aktifnya di Sumatera Barat.",
});

export default async function CompaniesPage() {
  await preloadDb();
  const companies = getPublicCompanies();
  return (
    <SiteShell>
      <div className="border-b border-line bg-brand-pale py-10">
        <div className="container-main grid items-center gap-6 sm:grid-cols-[1fr_auto]">
          <div>
            <h1 className="font-heading text-3xl font-extrabold text-brand-navy sm:text-4xl">Direktori Perusahaan</h1>
            <p className="mt-2 max-w-2xl text-sm text-ink-secondary sm:text-base">
              Kenali perusahaan yang memasang lowongan di Sumatera Barat. Status terverifikasi hanya diberikan setelah proses pemeriksaan admin.
            </p>
            <div className="mt-5 inline-flex items-center gap-2 rounded-xl border border-brand-light bg-white px-4 py-2.5 text-xs text-ink-secondary">
              <Search className="h-4 w-4 text-brand-primary" />
              {companies.length} perusahaan terdaftar · {companies.filter((c) => c.verified).length} terverifikasi
            </div>
          </div>
          <Image
            src="/images/sumbarhub/trust-and-verification-shield.webp"
            alt="Perisai verifikasi untuk membantu mengenali perusahaan yang telah diperiksa"
            width={260}
            height={173}
            sizes="(max-width: 640px) 180px, 260px"
            className="mx-auto h-auto w-36 object-contain sm:w-52"
          />
        </div>
      </div>
      <div className="container-main py-10">
        {companies.length === 0 ? (
          <EmptyState
            title="Belum ada perusahaan"
            description="Direktori perusahaan akan tampil setelah perusahaan mendaftar dan melengkapi profil."
            illustration={{
              src: "/images/sumbarhub/no-companies-found-illustration.webp",
              alt: "Pencarian direktori belum menemukan perusahaan",
            }}
            actionLabel="Cari Lowongan"
            actionHref="/lowongan"
          />
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {companies.map((company) => (
              <Link key={company.id} href={`/perusahaan/${company.slug}`} className="card-base group flex flex-col p-5 transition-all hover:-translate-y-0.5 hover:border-brand-primary/35 hover:shadow-lift">
                <div className="flex items-start gap-3.5">
                  <CompanyAvatar name={company.name} />
                  <div className="min-w-0 flex-1">
                    <h2 className="font-heading text-sm font-bold leading-snug text-brand-navy group-hover:text-brand-primary">{company.name}</h2>
                    <p className="mt-1 text-xs text-ink-secondary">{company.industry}</p>
                  </div>
                </div>
                <div className="mt-3 flex flex-wrap gap-1.5">
                  {company.verified ? <VerifiedBadge /> : <Badge variant="neutral">Belum Terverifikasi</Badge>}
                  {company.isDemo && <DemoBadge />}
                </div>
                <p className="mt-3 line-clamp-3 text-xs leading-relaxed text-ink-secondary">{company.description}</p>
                <div className="mt-auto flex items-center justify-between border-t border-line pt-4 mt-4 text-xs">
                  <span className="inline-flex items-center gap-1 text-ink-secondary"><MapPin className="h-3.5 w-3.5" /> {company.location}</span>
                  <span className="inline-flex items-center gap-1 font-semibold text-brand-primary"><Building2 className="h-3.5 w-3.5" /> {company.activeVacancies} lowongan</span>
                </div>
                <span className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-brand-primary">Lihat profil <ArrowRight className="h-3.5 w-3.5" /></span>
              </Link>
            ))}
          </div>
        )}
      </div>
    </SiteShell>
  );
}
