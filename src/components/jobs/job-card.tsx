"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Bookmark, Briefcase, CalendarClock, Clock, GraduationCap, MapPin, Wallet } from "lucide-react";
import { Badge, DemoBadge, VerifiedBadge } from "@/components/ui/badge";
import { useToast } from "@/components/ui/toast";
import type { Company, Job } from "@/lib/types";
import { cn, daysLeft, formatSalaryRange, formatShortDate, initials, timeAgo } from "@/lib/utils";

type JobCardProps = {
  job: Job;
  company?: Company;
  categoryName?: string;
  initiallySaved?: boolean;
  featured?: boolean;
  className?: string;
};

export function CompanyAvatar({ name, className }: { name: string; className?: string }) {
  return (
    <div
      className={cn(
        "flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-brand-soft font-heading text-sm font-extrabold text-brand-primary",
        className
      )}
      aria-hidden="true"
    >
      {initials(name.replace(/^\[Demo\]\s*/i, ""))}
    </div>
  );
}

export function JobCard({ job, company, initiallySaved = false, featured = false, className }: JobCardProps) {
  const [saved, setSaved] = useState(initiallySaved);
  const [busy, setBusy] = useState(false);
  const router = useRouter();
  const { toast } = useToast();
  const remaining = daysLeft(job.deadline);

  async function toggleSave() {
    if (busy) return;
    setBusy(true);
    try {
      const res = await fetch(`/api/jobs/${job.id}/save`, { method: saved ? "DELETE" : "POST" });
      const json = await res.json();
      if (res.status === 401) {
        toast("Silakan masuk untuk menyimpan lowongan.", "info");
        router.push(`/login?redirect=/lowongan/${job.slug}`);
        return;
      }
      if (!json.ok) throw new Error(json.error);
      setSaved(!saved);
      toast(saved ? "Lowongan dihapus dari tersimpan." : "Lowongan disimpan.", "success");
    } catch (err) {
      toast(err instanceof Error ? err.message : "Gagal memperbarui simpanan.", "error");
    } finally {
      setBusy(false);
    }
  }

  return (
    <article
      className={cn(
        "card-base group flex flex-col p-5 transition-all hover:border-brand-primary/35 hover:shadow-lift",
        featured && "border-brand-orange/40 bg-gradient-to-br from-[#FFFCF5] to-white",
        className
      )}
    >
      <div className="flex items-start gap-3.5">
        <CompanyAvatar name={company?.name ?? "Perusahaan"} />
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-1.5">
            {featured && <Badge variant="orange">Unggulan</Badge>}
            {job.isDemo && <DemoBadge />}
          </div>
          <h3 className="mt-1.5 font-heading text-base font-bold leading-snug text-brand-navy group-hover:text-brand-primary sm:text-[17px]">
            <Link href={`/lowongan/${job.slug}`} className="focus-visible:outline-none focus-visible:underline">
              {job.title}
            </Link>
          </h3>
          <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 text-sm text-ink-secondary">
            <span className="font-semibold text-ink">{company?.name ?? "Perusahaan"}</span>
            {company?.verified && <VerifiedBadge />}
          </div>
        </div>
        <button
          onClick={toggleSave}
          disabled={busy}
          aria-label={saved ? "Hapus dari lowongan tersimpan" : "Simpan lowongan"}
          className={cn(
            "flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border transition",
            saved ? "border-brand-primary bg-brand-soft text-brand-primary" : "border-line text-ink-muted hover:border-brand-primary hover:text-brand-primary"
          )}
        >
          <Bookmark className={cn("h-4 w-4", saved && "fill-current")} />
        </button>
      </div>

      <div className="mt-4 flex flex-wrap gap-2 text-xs text-ink-secondary">
        <span className="inline-flex items-center gap-1 rounded-lg bg-surface-soft px-2.5 py-1.5 font-medium">
          <MapPin className="h-3.5 w-3.5 text-brand-primary" /> {job.location}
        </span>
        <span className="inline-flex items-center gap-1 rounded-lg bg-surface-soft px-2.5 py-1.5 font-medium">
          <Briefcase className="h-3.5 w-3.5 text-brand-primary" /> {job.employmentType}
        </span>
        <span className="inline-flex items-center gap-1 rounded-lg bg-surface-soft px-2.5 py-1.5 font-medium">
          <GraduationCap className="h-3.5 w-3.5 text-brand-primary" /> {job.education}
        </span>
        {job.workArrangement !== "on-site" && (
          <span className="inline-flex items-center gap-1 rounded-lg bg-brand-soft px-2.5 py-1.5 font-semibold text-brand-primary capitalize">
            {job.workArrangement}
          </span>
        )}
      </div>

      <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-ink-secondary">
        <span className="inline-flex items-center gap-1">
          <Clock className="h-3.5 w-3.5" /> {job.experienceLabel ?? `${job.experienceMin} tahun pengalaman`}
        </span>
        <span className="inline-flex items-center gap-1 font-semibold text-brand-navy">
          <Wallet className="h-3.5 w-3.5 text-brand-orange" /> {formatSalaryRange(job.salaryMin, job.salaryMax)}
        </span>
      </div>

      <div className="mt-auto flex flex-wrap items-center justify-between gap-3 border-t border-line pt-4 mt-4">
        <div className="flex flex-wrap items-center gap-3 text-[11px] text-ink-muted">
          <span className="inline-flex items-center gap-1"><CalendarClock className="h-3.5 w-3.5" /> {timeAgo(job.publishedAt)}</span>
          <span className={cn("font-medium", remaining !== null && remaining <= 5 ? "text-danger" : "text-ink-secondary")}>
            Batas: {formatShortDate(job.deadline)}
          </span>
        </div>
        <Link
          href={`/lowongan/${job.slug}`}
          className="inline-flex items-center justify-center rounded-xl bg-brand-primary px-4 py-2 text-xs font-semibold text-white transition hover:bg-brand-navy"
        >
          Lihat Detail
        </Link>
      </div>
    </article>
  );
}
