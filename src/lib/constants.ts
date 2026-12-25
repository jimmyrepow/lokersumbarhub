import type { EducationLevel, EmploymentType, WorkArrangement, ReportReason } from "./types";

export const LOCATIONS = [
  { id: "loc-01", name: "Kota Padang", slug: "kota-padang", type: "Kota" as const },
  { id: "loc-02", name: "Kota Bukittinggi", slug: "kota-bukittinggi", type: "Kota" as const },
  { id: "loc-03", name: "Kota Payakumbuh", slug: "kota-payakumbuh", type: "Kota" as const },
  { id: "loc-04", name: "Kota Pariaman", slug: "kota-pariaman", type: "Kota" as const },
  { id: "loc-05", name: "Kota Solok", slug: "kota-solok", type: "Kota" as const },
  { id: "loc-06", name: "Kota Padang Panjang", slug: "kota-padang-panjang", type: "Kota" as const },
  { id: "loc-07", name: "Kabupaten Agam", slug: "kabupaten-agam", type: "Kabupaten" as const },
  { id: "loc-08", name: "Kabupaten Tanah Datar", slug: "kabupaten-tanah-datar", type: "Kabupaten" as const },
  { id: "loc-09", name: "Kabupaten Lima Puluh Kota", slug: "kabupaten-lima-puluh-kota", type: "Kabupaten" as const },
  { id: "loc-10", name: "Kabupaten Solok", slug: "kabupaten-solok", type: "Kabupaten" as const },
  { id: "loc-11", name: "Kabupaten Pesisir Selatan", slug: "kabupaten-pesisir-selatan", type: "Kabupaten" as const },
  { id: "loc-12", name: "Kabupaten Pasaman", slug: "kabupaten-pasaman", type: "Kabupaten" as const },
  { id: "loc-13", name: "Kabupaten Pasaman Barat", slug: "kabupaten-pasaman-barat", type: "Kabupaten" as const },
  { id: "loc-14", name: "Kabupaten Dharmasraya", slug: "kabupaten-dharmasraya", type: "Kabupaten" as const },
  { id: "loc-15", name: "Kabupaten Sijunjung", slug: "kabupaten-sijunjung", type: "Kabupaten" as const },
  { id: "loc-16", name: "Kabupaten Kepulauan Mentawai", slug: "kabupaten-kepulauan-mentawai", type: "Kabupaten" as const },
  { id: "loc-17", name: "Kabupaten Solok Selatan", slug: "kabupaten-solok-selatan", type: "Kabupaten" as const },
  { id: "loc-18", name: "Kabupaten Padang Pariaman", slug: "kabupaten-padang-pariaman", type: "Kabupaten" as const },
  { id: "loc-19", name: "Kota Sawahlunto", slug: "kota-sawahlunto", type: "Kota" as const },
];

export const CATEGORIES = [
  { id: "cat-01", name: "Administrasi", slug: "administrasi", icon: "FileText", description: "Admin perkantoran, sekretariat, dan operasional" },
  { id: "cat-02", name: "Akuntansi dan Keuangan", slug: "akuntansi-dan-keuangan", icon: "Calculator", description: "Akuntansi, audit, pajak, dan manajemen keuangan" },
  { id: "cat-03", name: "Teknologi Informasi", slug: "teknologi-informasi", icon: "Laptop", description: "Pengembangan software, data, dan infrastruktur IT" },
  { id: "cat-04", name: "Pendidikan", slug: "pendidikan", icon: "GraduationCap", description: "Guru, dosen, tenaga pendidik, dan administrasi sekolah" },
  { id: "cat-05", name: "Kesehatan", slug: "kesehatan", icon: "HeartPulse", description: "Medis, keperawatan, farmasi, dan layanan kesehatan" },
  { id: "cat-06", name: "Perhotelan dan Pariwisata", slug: "perhotelan-dan-pariwisata", icon: "Hotel", description: "Hotel, restoran, travel, dan industri pariwisata" },
  { id: "cat-07", name: "Penjualan dan Marketing", slug: "penjualan-dan-marketing", icon: "Megaphone", description: "Sales, pemasaran digital, dan pengembangan bisnis" },
  { id: "cat-08", name: "Teknik dan Engineering", slug: "teknik-dan-engineering", icon: "Wrench", description: "Teknik sipil, mesin, listrik, dan konstruksi" },
  { id: "cat-09", name: "Logistik", slug: "logistik", icon: "Truck", description: "Rantai pasok, gudang, dan distribusi" },
  { id: "cat-10", name: "Manufaktur", slug: "manufaktur", icon: "Factory", description: "Produksi, quality control, dan operasional pabrik" },
  { id: "cat-11", name: "Customer Service", slug: "customer-service", icon: "Headphones", description: "Layanan pelanggan, call center, dan layanan lapangan" },
  { id: "cat-12", name: "Pemerintahan dan Nonprofit", slug: "pemerintahan-dan-nonprofit", icon: "Landmark", description: "Layanan publik, BUMD, yayasan, dan organisasi sosial" },
];

export const EMPLOYMENT_TYPES: EmploymentType[] = [
  "Full Time",
  "Part Time",
  "Freelance",
  "Contract",
  "Internship",
];

export const WORK_ARRANGEMENTS: { value: WorkArrangement; label: string }[] = [
  { value: "on-site", label: "On-site" },
  { value: "hybrid", label: "Hybrid" },
  { value: "remote", label: "Remote" },
];

export const EDUCATION_LEVELS: EducationLevel[] = [
  "Semua jenjang",
  "SMP",
  "SMA/SMK",
  "D1",
  "D2",
  "D3",
  "D4",
  "S1",
  "S2",
  "S3",
];

export const EXPERIENCE_OPTIONS = [
  { value: "", label: "Semua pengalaman" },
  { value: "0", label: "Fresh Graduate / Tanpa pengalaman" },
  { value: "1", label: "1–2 tahun" },
  { value: "3", label: "3–5 tahun" },
  { value: "5", label: "Lebih dari 5 tahun" },
];

export const SALARY_RANGES = [
  { value: "", label: "Semua rentang gaji" },
  { value: "0-3000000", label: "Di bawah Rp3.000.000" },
  { value: "3000000-5000000", label: "Rp3.000.000 – Rp5.000.000" },
  { value: "5000000-8000000", label: "Rp5.000.000 – Rp8.000.000" },
  { value: "8000000-15000000", label: "Rp8.000.000 – Rp15.000.000" },
  { value: "15000000-", label: "Di atas Rp15.000.000" },
];

export const REPORT_REASONS: ReportReason[] = [
  "Lowongan mencurigakan / penipuan",
  "Informasi tidak sesuai",
  "Lowongan kedaluwarsa",
  "Perusahaan tidak dapat diverifikasi",
  "Lainnya",
];

export const APPLICATION_STATUS_LABELS: Record<string, string> = {
  terkirim: "Terkirim",
  ditinjau: "Ditinjau",
  dalam_seleksi: "Dalam Seleksi",
  wawancara: "Wawancara",
  diterima: "Diterima",
  ditolak: "Ditolak",
};

export const JOB_STATUS_LABELS: Record<string, string> = {
  draft: "Draf",
  pending: "Menunggu Moderasi",
  approved: "Aktif",
  rejected: "Ditolak",
  revision: "Perlu Revisi",
  expired: "Kedaluwarsa",
  suspended: "Ditangguhkan",
};

export const ARTICLE_CATEGORIES = [
  { id: "ac-01", name: "Tips Karier", slug: "tips-karier" },
  { id: "ac-02", name: "Tips CV", slug: "tips-cv" },
  { id: "ac-03", name: "Wawancara Kerja", slug: "wawancara-kerja" },
  { id: "ac-04", name: "Dunia Kerja", slug: "dunia-kerja" },
  { id: "ac-05", name: "Pengembangan Skill", slug: "pengembangan-skill" },
  { id: "ac-06", name: "Fresh Graduate", slug: "fresh-graduate" },
  { id: "ac-07", name: "Informasi Ketenagakerjaan", slug: "informasi-ketenagakerjaan" },
];
