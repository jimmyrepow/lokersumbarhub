"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Filter, RotateCcw, X } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { EmptyState } from "@/components/ui/empty-state";
import { Pagination } from "@/components/ui/pagination";
import { JobCardSkeleton } from "@/components/ui/skeleton";
import { JobCard } from "@/components/jobs/job-card";
import { JobSearchBar } from "@/components/jobs/job-search-bar";
import { JobFilterPanel } from "@/components/jobs/job-filter-panel";
import {
  defaultJobFilters,
  filtersToParams,
  getActiveFilterChips,
  type JobFilters,
} from "@/lib/job-filters";
import type { Company, Job } from "@/lib/types";

type JobResult = {
  jobs: Job[];
  total: number;
  page: number;
  totalPages: number;
};

type Props = {
  initialFilters: Partial<JobFilters>;
  companies: Company[];
  categories: Array<{ id: string; name: string; slug: string }>;
  savedJobIds: string[];
};

export function JobBrowser({ initialFilters, companies, categories, savedJobIds }: Props) {
  const router = useRouter();
  const [filters, setFilters] = useState<JobFilters>({ ...defaultJobFilters, ...initialFilters });
  const [result, setResult] = useState<JobResult | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [drawerOpen, setDrawerOpen] = useState(false);

  const companyMap = new Map(companies.map((c) => [c.id, c]));
  const categoryMap = new Map(categories.map((c) => [c.id, c.name]));

  const fetchJobs = useCallback(async (f: JobFilters) => {
    setLoading(true);
    setError("");
    try {
      const res = await fetch(`/api/jobs?${filtersToParams(f).toString()}`);
      const json = await res.json();
      if (!json.ok) throw new Error(json.error || "Gagal memuat lowongan.");
      setResult(json.data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Gagal memuat lowongan.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchJobs(filters);
    const query = filtersToParams(filters).toString();
    router.replace(`/lowongan${query ? `?${query}` : ""}`, { scroll: false });
  }, [filters, fetchJobs, router]);

  useEffect(() => {
    if (!drawerOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setDrawerOpen(false);
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [drawerOpen]);

  function update<K extends keyof JobFilters>(key: K, value: JobFilters[K]) {
    setFilters((prev) => ({ ...prev, [key]: value, page: key === "page" ? (value as number) : 1 }));
  }

  function clearAll() {
    setFilters({ ...defaultJobFilters });
  }

  const activeChips = getActiveFilterChips(filters);

  const filterPanel = (
    <JobFilterPanel filters={filters} hasActiveFilters={activeChips.length > 0} onChange={update} onClear={clearAll} />
  );

  return (
    <div className="space-y-6">
      <JobSearchBar compact initialQ={filters.q} initialLocation={filters.location} initialCategory={filters.category} />

      <div className="grid gap-6 lg:grid-cols-[280px_1fr]">
        <aside className="hidden lg:block">
          <div className="card-base sticky top-[92px] p-5">{filterPanel}</div>
        </aside>

        <div className="min-w-0">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="text-sm font-semibold text-brand-navy" aria-live="polite">
                {loading ? "Mencari lowongan…" : `${result?.total ?? 0} lowongan ditemukan`}
              </p>
              <p className="text-xs text-ink-secondary">Lowongan aktif dan belum melewati batas pendaftaran</p>
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={() => setDrawerOpen(true)}
                className="inline-flex items-center gap-2 rounded-xl border border-line bg-white px-3.5 py-2.5 text-sm font-semibold text-ink lg:hidden"
              >
                <Filter className="h-4 w-4 text-brand-primary" /> Filter
                {activeChips.length > 0 && <Badge variant="primary">{activeChips.length}</Badge>}
              </button>
              <select
                value={filters.sort}
                onChange={(e) => update("sort", e.target.value)}
                aria-label="Urutkan lowongan"
                className="rounded-xl border border-line bg-white px-3.5 py-2.5 text-sm font-semibold text-ink focus:border-brand-primary focus:outline-none"
              >
                <option value="terbaru">Terbaru</option>
                <option value="relevansi">Relevansi</option>
                <option value="salary">Gaji tertinggi</option>
                <option value="deadline">Deadline terdekat</option>
              </select>
            </div>
          </div>

          {activeChips.length > 0 && (
            <div className="mb-5 flex flex-wrap items-center gap-2">
              {activeChips.map((chip) => (
                <button
                  key={chip.key}
                  onClick={() => setFilters((prev) => ({ ...prev, [chip.key]: chip.key === "page" ? 1 : "", page: 1 }))}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-brand-light bg-brand-pale px-2.5 py-1.5 text-xs font-semibold text-brand-primary hover:bg-brand-soft"
                >
                  {chip.label} <X className="h-3.5 w-3.5" />
                </button>
              ))}
              <button onClick={clearAll} className="inline-flex items-center gap-1 px-2 text-xs font-semibold text-ink-secondary hover:text-danger">
                <RotateCcw className="h-3.5 w-3.5" /> Hapus semua
              </button>
            </div>
          )}

          {error && (
            <div className="rounded-card border border-danger/30 bg-[#FDECEE] p-5 text-sm text-danger">
              <p className="font-semibold">Gagal memuat lowongan</p>
              <p className="mt-1">{error}</p>
              <button onClick={() => fetchJobs(filters)} className="btn-outline mt-3 py-2 text-xs">Coba lagi</button>
            </div>
          )}

          {loading && (
            <div className="grid gap-4">
              {[1, 2, 3, 4].map((i) => <JobCardSkeleton key={i} />)}
            </div>
          )}

          {!loading && !error && (result?.jobs.length ?? 0) === 0 && (
            <EmptyState
              title="Belum ada lowongan yang cocok"
              description="Coba ubah kata kunci, pilih kabupaten/kota lain, atau hapus sebagian filter untuk melihat lebih banyak peluang."
              illustration={{
                src: "/images/sumbarhub/empty-job-search-illustration.webp",
                alt: "Pencari kerja belum menemukan lowongan yang cocok",
              }}
              actionLabel="Hapus semua filter"
              onAction={clearAll}
            />
          )}

          {!loading && !error && (result?.jobs.length ?? 0) > 0 && (
            <>
              <div className="grid gap-4">
                {result!.jobs.map((job) => (
                  <JobCard
                    key={job.id}
                    job={job}
                    company={companyMap.get(job.companyId)}
                    categoryName={categoryMap.get(job.categoryId)}
                    initiallySaved={savedJobIds.includes(job.id)}
                  />
                ))}
              </div>
              <Pagination page={result!.page} totalPages={result!.totalPages} onPageChange={(p) => update("page", p)} />
            </>
          )}
        </div>
      </div>

      {drawerOpen && (
        <div className="fixed inset-0 z-[80] flex justify-end bg-brand-navy/50 lg:hidden" role="dialog" aria-modal="true" aria-label="Filter lowongan">
          <div className="absolute inset-0" onClick={() => setDrawerOpen(false)} />
          <div className="relative flex h-full w-full max-w-sm flex-col bg-white shadow-search">
            <div className="flex items-center justify-between border-b border-line px-5 py-4">
              <h2 className="font-heading text-base font-bold text-brand-navy">Filter Lowongan</h2>
              <button onClick={() => setDrawerOpen(false)} className="rounded-lg p-1.5 text-ink-secondary" aria-label="Tutup filter"><X className="h-5 w-5" /></button>
            </div>
            <div className="flex-1 overflow-y-auto p-5">{filterPanel}</div>
            <div className="border-t border-line p-4">
              <button onClick={() => setDrawerOpen(false)} className="btn-primary w-full">
                Tampilkan {result?.total ?? 0} Lowongan
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
