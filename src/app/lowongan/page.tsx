import type { Metadata } from "next";
import { SiteShell } from "@/components/layout/site-shell";
import { JobBrowser } from "@/components/jobs/job-browser";
import { getCurrentUser } from "@/lib/auth";
import { getDb } from "@/lib/db";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  path: "/lowongan",
  title: "Temukan Lowongan Kerja Sumatera Barat",
  description: "Cari lowongan kerja di seluruh kabupaten dan kota Sumatera Barat. Filter berdasarkan lokasi, kategori, pendidikan, gaji, dan jenis pekerjaan.",
});

type Props = {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

export default async function LowonganPage({ searchParams }: Props) {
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
        <div className="container-main">
          <h1 className="font-heading text-3xl font-extrabold text-brand-navy sm:text-4xl">Temukan Lowongan Kerja</h1>
          <p className="mt-2 max-w-2xl text-sm text-ink-secondary sm:text-base">
            Telusuri peluang kerja di seluruh Sumatera Barat menggunakan filter lokasi, kategori, pendidikan, pengalaman, dan rentang gaji.
          </p>
        </div>
      </div>
      <div className="container-main py-8 sm:py-10">
        <JobBrowser initialFilters={initialFilters} companies={db.companies} categories={db.categories} savedJobIds={savedJobIds} />
      </div>
    </SiteShell>
  );
}
