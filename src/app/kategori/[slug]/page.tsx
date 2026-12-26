export const dynamic = "force-dynamic";

import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { SiteShell } from "@/components/layout/site-shell";
import { JobBrowser } from "@/components/jobs/job-browser";
import { getCurrentUser } from "@/lib/auth";
import {getDb, preloadDb } from "@/lib/db";
import { pageMetadata } from "@/lib/seo";

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const category = getDb().categories.find((c) => c.slug === slug);
  if (!category) return pageMetadata({ title: "Kategori tidak ditemukan", description: "Kategori lowongan tidak ditemukan di LokerSumbarHub.", path: `/kategori/${slug}`, noIndex: true });
  return pageMetadata({
    path: `/kategori/${slug}`,
    title: `Lowongan ${category.name} Sumatera Barat`,
    description: `Temukan lowongan kerja kategori ${category.name} di Padang dan seluruh Sumatera Barat di LokerSumbarHub.`,
  });
}

export default async function CategoryPage({ params }: Props) {
  await preloadDb();
  const { slug } = await params;
  const db = getDb();
  const category = db.categories.find((c) => c.slug === slug);
  if (!category) notFound();
  const user = await getCurrentUser();
  const savedJobIds = user ? db.savedJobs.filter((s) => s.userId === user.id).map((s) => s.jobId) : [];

  return (
    <SiteShell>
      <div className="border-b border-line bg-brand-pale py-10">
        <div className="container-main">
          <span className="text-xs font-bold uppercase tracking-wider text-brand-orange">Kategori Pekerjaan</span>
          <h1 className="mt-2 font-heading text-3xl font-extrabold text-brand-navy sm:text-4xl">Lowongan {category.name}</h1>
          <p className="mt-2 max-w-2xl text-sm text-ink-secondary">{category.description} di seluruh Sumatera Barat.</p>
        </div>
      </div>
      <div className="container-main py-8 sm:py-10">
        <JobBrowser
          initialFilters={{ category: category.slug }}
          companies={db.companies}
          categories={db.categories}
          savedJobIds={savedJobIds}
        />
      </div>
    </SiteShell>
  );
}
