"use client";

import { SlidersHorizontal } from "lucide-react";
import {
  CATEGORIES,
  EDUCATION_LEVELS,
  EMPLOYMENT_TYPES,
  EXPERIENCE_OPTIONS,
  LOCATIONS,
  SALARY_RANGES,
  WORK_ARRANGEMENTS,
} from "@/lib/constants";
import type { JobFilters } from "@/lib/job-filters";

type Props = {
  filters: JobFilters;
  hasActiveFilters: boolean;
  onChange: <K extends keyof JobFilters>(key: K, value: JobFilters[K]) => void;
  onClear: () => void;
};

export function JobFilterPanel({ filters, hasActiveFilters, onChange, onClear }: Props) {
  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <h2 className="flex items-center gap-2 font-heading text-sm font-bold text-brand-navy">
          <SlidersHorizontal className="h-4 w-4 text-brand-primary" /> Filter Lowongan
        </h2>
        {hasActiveFilters && (
          <button onClick={onClear} className="text-xs font-semibold text-brand-primary hover:underline">Reset</button>
        )}
      </div>

      <FilterSelect label="Kabupaten / Kota" value={filters.location} onChange={(v) => onChange("location", v)} options={[{ value: "", label: "Semua wilayah" }, ...LOCATIONS.map((l) => ({ value: l.slug, label: l.name }))]} />
      <FilterSelect label="Kategori Pekerjaan" value={filters.category} onChange={(v) => onChange("category", v)} options={[{ value: "", label: "Semua kategori" }, ...CATEGORIES.map((c) => ({ value: c.slug, label: c.name }))]} />
      <FilterSelect label="Jenis Pekerjaan" value={filters.employmentType} onChange={(v) => onChange("employmentType", v)} options={[{ value: "", label: "Semua jenis" }, ...EMPLOYMENT_TYPES.map((t) => ({ value: t, label: t }))]} />
      <FilterSelect label="Tingkat Pendidikan" value={filters.education} onChange={(v) => onChange("education", v)} options={EDUCATION_LEVELS.map((e) => ({ value: e === "Semua jenjang" ? "" : e, label: e }))} />
      <FilterSelect label="Pengalaman Kerja" value={filters.experience} onChange={(v) => onChange("experience", v)} options={EXPERIENCE_OPTIONS} />
      <FilterSelect label="Rentang Gaji" value={filters.salary} onChange={(v) => onChange("salary", v)} options={SALARY_RANGES} />
      <FilterSelect label="Aturan Kerja" value={filters.workArrangement} onChange={(v) => onChange("workArrangement", v)} options={[{ value: "", label: "Semua aturan" }, ...WORK_ARRANGEMENTS.map((w) => ({ value: w.value, label: w.label }))]} />
      <FilterSelect label="Tanggal Diposting" value={filters.datePosted} onChange={(v) => onChange("datePosted", v)} options={[{ value: "", label: "Kapan saja" }, { value: "3", label: "3 hari terakhir" }, { value: "7", label: "7 hari terakhir" }, { value: "30", label: "30 hari terakhir" }]} />
    </div>
  );
}

function FilterSelect({
  label,
  value,
  onChange,
  options,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  options: Array<{ value: string; label: string }>;
}) {
  return (
    <div>
      <label className="label-base text-xs">{label}</label>
      <select value={value} onChange={(e) => onChange(e.target.value)} className="input-base py-2.5 text-xs">
        {options.map((o) => (
          <option key={`${o.value}-${o.label}`} value={o.value}>{o.label}</option>
        ))}
      </select>
    </div>
  );
}
