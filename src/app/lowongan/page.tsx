export const dynamic = "force-dynamic";

import type { Metadata } from "next";
import Image from "next/image";
import { SiteShell } from "@/components/layout/site-shell";
import { JobBrowser } from "@/components/jobs/job-browser";
import { getCurrentUser } from "@/lib/auth";
import {getDb, preloadDb } from "@/lib/db";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  path: "/lowongan",
  title: "Temukan Lowongan Kerja Sumatera Barat",
  description: "Cari lowongan kerja di seluruh kabupaten dan kota Sumatera Barat. Filter berdasarkan lokasi, kategori, pendidikan, gaji, dan jenis pekerjaan.",
  image: "/og-lokersumbarhub.webp",
  imageAlt: "Temukan Lowongan Kerja Sumatera Barat di LokerSumbarHub",
});

type Props = {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

export default async function LowonganPage({ searchParams }: Props) {
  await preloadDb();
  const sp = await searchParams;
  const pick = (key: string) => (typeof sp[key] === "string" ? (sp[key] as string) : "");
  const db = getDb();
  const user = await getCurrentUser();
  const savedJobIds = user ? db.savedJobs.filter((s) => s.userId === user.id).map((s) => s.jobId) : [];

  const initialFilters = {
    q: pick("q"),
    location: pick("location"),
    category: pick("category"),
    employmentType: pick("employmentType"),
    education: pick("education"),
    experience: pick("experience"),
    salary: pick("salary"),
    workArrangement: pick("workArrangement"),
    datePosted: pick("datePosted"),
    sort: pick("sort") || "terbaru",
    page: Number(pick("page")) || 1,
  };

  return (
    <SiteShell>
      <div className="border-b border-line bg-brand-pale py-10">
        <div className="container-main grid items-center gap-6 lg:grid-cols-[1.05fr_0.95fr]">
          <div>
            <h1 className="font-heading text-3xl font-extrabold text-brand-navy sm:text-4xl">Temukan Lowongan Kerja</h1>
            <p className="mt-2 max-w-2xl text-sm text-ink-secondary sm:text-base">
              Telusuri peluang kerja di seluruh Sumatera Barat menggunakan filter lokasi, kategori, pendidikan, pengalaman, dan rentang gaji.
            </p>
          </div>
          <div className="hidden overflow-hidden rounded-2xl border border-line bg-white shadow-soft lg:block">
            <Image
              src="/images/sumbarhub/spanduk-karier-digital-lokersumbarhub.webp"
              alt="Spanduk karier digital LokerSumbarHub"
              width={1400}
              height={700}
              className="h-auto w-full"
            />
          </div>
        </div>
      </div>
      <div className="container-main py-8 sm:py-10">
        <JobBrowser initialFilters={initialFilters} companies={db.companies} categories={db.categories} savedJobIds={savedJobIds} />
      </div>
    </SiteShell>
  );
}
