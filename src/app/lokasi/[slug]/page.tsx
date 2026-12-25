import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { SiteShell } from "@/components/layout/site-shell";
import { JobBrowser } from "@/components/jobs/job-browser";
import { getCurrentUser } from "@/lib/auth";
import { getDb } from "@/lib/db";

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const loc = getDb().locations.find((l) => l.slug === slug);
  return {
    alternates: { canonical: `/lokasi/${slug}` }, title: loc ? `Lowongan Kerja ${loc.name} Sumatera Barat` : "Lokasi tidak ditemukan" };
}

export default async function LocationPage({ params }: Props) {
  const { slug } = await params;
  const db = getDb();
  const location = db.locations.find((l) => l.slug === slug);
  if (!location) notFound();
  const user = await getCurrentUser();
  const savedJobIds = user ? db.savedJobs.filter((s) => s.userId === user.id).map((s) => s.jobId) : [];

  return (
    <SiteShell>
      <div className="border-b border-line bg-brand-pale py-10">
        <div className="container-main">
          <span className="text-xs font-bold uppercase tracking-wider text-brand-orange">Jelajahi {location.type}</span>
          <h1 className="mt-2 font-heading text-3xl font-extrabold text-brand-navy sm:text-4xl">Lowongan Kerja di {location.name}</h1>
          <p className="mt-2 max-w-2xl text-sm text-ink-secondary">
            Temukan peluang kerja aktif di {location.name}, Sumatera Barat. Gunakan filter kategori, pendidikan, dan gaji untuk menyaring hasil.
          </p>
        </div>
      </div>
      <div className="container-main py-8 sm:py-10">
        <JobBrowser
          initialFilters={{ location: location.slug }}
          companies={db.companies}
          categories={db.categories}
          savedJobIds={savedJobIds}
        />
      </div>
    </SiteShell>
  );
}
