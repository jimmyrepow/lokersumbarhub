import { CATEGORIES, EDUCATION_LEVELS, EMPLOYMENT_TYPES, LOCATIONS, WORK_ARRANGEMENTS } from "./constants";
import { csvToRecords, type CsvRecord } from "./csv";
import type { EducationLevel, EmploymentType, Job, WorkArrangement } from "./types";
import { isFutureDeadline, normalizeDeadline } from "./utils";

export const JOB_IMPORT_HEADERS = [
  "judul",
  "kategori",
  "lokasi",
  "jenis_pekerjaan",
  "sistem_kerja",
  "pendidikan",
  "pengalaman_min",
  "gaji_min",
  "gaji_max",
  "deskripsi",
  "tanggung_jawab",
  "persyaratan",
  "keterampilan",
  "benefit",
  "jadwal_kerja",
  "batas_pendaftaran",
  "metode_pendaftaran",
  "url_pendaftaran",
] as const;

export const JOB_IMPORT_TEMPLATE_ROWS: string[][] = [
  [
    "Staf Administrasi Kantor",
    "Administrasi",
    "Kota Padang",
    "Full Time",
    "on-site",
    "SMA/SMK",
    "0",
    "3000000",
    "4500000",
    "Mengelola administrasi harian, arsip dokumen, dan laporan rutin kantor cabang.",
    "Mengelola arsip|Menyusun laporan bulanan",
    "Pendidikan minimal SMA/SMK|Menguasai Microsoft Excel",
    "Administrasi|Excel|Komunikasi",
    "BPJS Ketenagakerjaan|Uang makan",
    "Senin-Jumat, 08.00-17.00 WIB",
    "2026-12-31",
    "platform",
    "",
  ],
];

export const JOB_EXPORT_HEADERS = [
  "id",
  "judul",
  "kategori",
  "lokasi",
  "jenis_pekerjaan",
  "sistem_kerja",
  "pendidikan",
  "pengalaman_min",
  "gaji_min",
  "gaji_max",
  "deskripsi",
  "tanggung_jawab",
  "persyaratan",
  "keterampilan",
  "benefit",
  "jadwal_kerja",
  "batas_pendaftaran",
  "metode_pendaftaran",
  "url_pendaftaran",
  "status",
] as const;

export type ImportedJobInput = {
  title: string;
  categoryId: string;
  location: string;
  employmentType: EmploymentType;
  workArrangement: WorkArrangement;
  education: EducationLevel;
  experienceMin: number;
  salaryMin: number | null;
  salaryMax: number | null;
  description: string;
  responsibilities: string[];
  requirements: string[];
  skills: string[];
  benefits: string[];
  workingSchedule: string;
  deadline: string;
  applicationMethod: "platform" | "external";
  externalUrl?: string;
};

function splitList(value: string | undefined): string[] {
  if (!value) return [];
  return value
    .split(/[|;\n]/)
    .map((item) => item.trim())
    .filter(Boolean);
}

function parseNumber(value: string | undefined): number | null {
  if (!value) return null;
  const cleaned = value.replace(/[^0-9]/g, "");
  if (!cleaned) return null;
  const n = Number(cleaned);
  return Number.isFinite(n) ? n : null;
}

function matchByLabel<T extends string>(input: string, options: readonly T[]): T | null {
  const needle = input.trim().toLowerCase();
  if (!needle) return null;
  return options.find((opt) => opt.toLowerCase() === needle) ?? null;
}

function matchCategory(input: string): { id: string; name: string } | null {
  const needle = input.trim().toLowerCase();
  if (!needle) return null;
  const found = CATEGORIES.find(
    (c) => c.name.toLowerCase() === needle || c.slug === needle || c.id === needle || c.name.toLowerCase().includes(needle),
  );
  return found ? { id: found.id, name: found.name } : null;
}

function matchLocation(input: string): string | null {
  const needle = input.trim().toLowerCase();
  if (!needle) return null;
  const found = LOCATIONS.find((l) => l.name.toLowerCase() === needle || l.slug === needle || l.name.toLowerCase().includes(needle));
  return found ? found.name : null;
}

function matchEmploymentType(input: string): EmploymentType | null {
  const direct = matchByLabel(input, EMPLOYMENT_TYPES);
  if (direct) return direct;
  const needle = input.trim().toLowerCase();
  const aliases: Record<string, EmploymentType> = {
    "full-time": "Full Time",
    fulltime: "Full Time",
    penuh: "Full Time",
    "part-time": "Part Time",
    parttime: "Part Time",
    kontrak: "Contract",
    kontrak_waktu_tertentu: "Contract",
    pkl: "Internship",
    magang: "Internship",
    paruh_waktu: "Part Time",
  };
  return aliases[needle] ?? null;
}

function matchWorkArrangement(input: string): WorkArrangement | null {
  const direct = matchByLabel(input, WORK_ARRANGEMENTS.map((w) => w.value) as WorkArrangement[]);
  if (direct) return direct;
  const needle = input.trim().toLowerCase();
  const aliases: Record<string, WorkArrangement> = {
    onsite: "on-site",
    "di_kantor": "on-site",
    kantor: "on-site",
    wfh: "remote",
    "jarak_jauh": "remote",
  };
  return aliases[needle] ?? null;
}

function matchEducation(input: string): EducationLevel | null {
  if (!input.trim()) return "Semua jenjang";
  const direct = matchByLabel(input, EDUCATION_LEVELS);
  if (direct) return direct;
  const needle = input.trim().toLowerCase();
  const aliases: Record<string, EducationLevel> = {
    sma: "SMA/SMK",
    smk: "SMA/SMK",
    "sma/smk": "SMA/SMK",
    slta: "SMA/SMK",
    sarjana: "S1",
    magister: "S2",
    doktor: "S3",
  };
  return aliases[needle] ?? null;
}

/** Validate and normalize one CSV record into job input, collecting row errors. */
export function parseJobRecord(record: CsvRecord): { data?: ImportedJobInput; errors: string[] } {
  const errors: string[] = [];
  const title = record.judul ?? record.title ?? "";
  if (title.trim().length < 5) errors.push("Judul minimal 5 karakter");

  const category = matchCategory(record.kategori ?? record.category ?? "");
  if (!category) errors.push("Kategori tidak dikenal");

  const location = matchLocation(record.lokasi ?? record.location ?? "");
  if (!location) errors.push("Lokasi tidak dikenal (harus salah satu kabupaten/kota Sumbar)");

  const employmentType = matchEmploymentType(record.jenis_pekerjaan ?? record.employment_type ?? "");
  if (!employmentType) errors.push("Jenis pekerjaan tidak valid");

  const workArrangement = matchWorkArrangement(record.sistem_kerja ?? record.work_arrangement ?? "on-site");
  if (!workArrangement) errors.push("Sistem kerja tidak valid (on-site/remote/hybrid)");

  const education = matchEducation(record.pendidikan ?? record.education ?? "");
  if (!education) errors.push("Pendidikan tidak valid");

  const experienceMin = parseNumber(record.pengalaman_min ?? record.experience_min) ?? 0;
  if (experienceMin < 0 || experienceMin > 40) errors.push("Pengalaman minimal harus 0-40 tahun");

  const salaryMin = parseNumber(record.gaji_min ?? record.salary_min);
  const salaryMax = parseNumber(record.gaji_max ?? record.salary_max);
  if (salaryMin !== null && salaryMax !== null && salaryMax < salaryMin) {
    errors.push("Gaji maksimum lebih kecil dari gaji minimum");
  }

  const description = record.deskripsi ?? record.description ?? "";
  if (description.trim().length < 30) errors.push("Deskripsi minimal 30 karakter");

  const responsibilities = splitList(record.tanggung_jawab ?? record.responsibilities);
  if (responsibilities.length === 0) errors.push("Tambahkan minimal satu tanggung jawab (pisahkan dengan |)");

  const requirements = splitList(record.persyaratan ?? record.requirements);
  if (requirements.length === 0) errors.push("Tambahkan minimal satu persyaratan (pisahkan dengan |)");

  const deadlineRaw = record.batas_pendaftaran ?? record.deadline ?? "";
  if (!deadlineRaw) errors.push("Batas pendaftaran wajib diisi");
  else if (!isFutureDeadline(deadlineRaw)) errors.push("Batas pendaftaran harus di masa depan");

  const methodRaw = (record.metode_pendaftaran ?? record.application_method ?? "platform").toLowerCase();
  const applicationMethod: "platform" | "external" = methodRaw === "external" || methodRaw === "eksternal" ? "external" : "platform";
  const externalUrl = (record.url_pendaftaran ?? record.external_url ?? "").trim();
  if (applicationMethod === "external") {
    if (!/^https?:\/\/.+/i.test(externalUrl)) errors.push("URL pendaftaran eksternal harus diawali http:// atau https://");
  }

  if (errors.length > 0 || !category || !location || !employmentType || !workArrangement || !education) {
    return { errors };
  }

  return {
    errors: [],
    data: {
      title: title.trim(),
      categoryId: category.id,
      location,
      employmentType,
      workArrangement,
      education,
      experienceMin,
      salaryMin,
      salaryMax,
      description: description.trim(),
      responsibilities,
      requirements,
      skills: splitList(record.keterampilan ?? record.skills),
      benefits: splitList(record.benefit ?? record.benefits),
      workingSchedule: (record.jadwal_kerja ?? record.working_schedule ?? "Senin–Jumat, 08.00–17.00 WIB").trim() || "Senin–Jumat, 08.00–17.00 WIB",
      deadline: normalizeDeadline(deadlineRaw),
      applicationMethod,
      externalUrl: applicationMethod === "external" ? externalUrl : undefined,
    },
  };
}

export function parseJobImportCsv(csvText: string): { total: number; records: Array<{ row: number; data?: ImportedJobInput; errors: string[] }> } {
  const records = csvToRecords(csvText);
  return {
    total: records.length,
    records: records.map((record, index) => ({ row: index + 2, ...parseJobRecord(record) })),
  };
}

export function jobToExportRow(job: Job): unknown[] {
  const category = CATEGORIES.find((c) => c.id === job.categoryId);
  return [
    job.id,
    job.title,
    category?.name ?? job.categoryId,
    job.location,
    job.employmentType,
    job.workArrangement,
    job.education,
    job.experienceMin,
    job.salaryMin ?? "",
    job.salaryMax ?? "",
    job.description,
    job.responsibilities.join(" | "),
    job.requirements.join(" | "),
    job.skills.join(" | "),
    job.benefits.join(" | "),
    job.workingSchedule,
    job.deadline.slice(0, 10),
    job.applicationMethod,
    job.externalUrl ?? "",
    job.status,
  ];
}
