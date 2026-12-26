"use client";

import { useEffect, useMemo, useState } from "react";
import { AlertTriangle, CheckCircle2, FileSearch, Lightbulb, RotateCcw, Sparkles } from "lucide-react";
import { useToast } from "@/components/ui/toast";
import { downloadDocx, downloadPdf, slugForFile, type DocBlock } from "./export";
import {
  DownloadButtons,
  Field,
  LocalSaveNote,
  PanelHeader,
  readStorage,
  todayIso,
  writeStorage,
} from "./shared";

type CheckResult = {
  id: string;
  label: string;
  weight: number;
  passed: boolean;
  detail: string;
  tip: string;
};

type CvReport = {
  score: number;
  level: { label: string; tone: "success" | "warning" | "danger" | "neutral" };
  checks: CheckResult[];
  passedCount: number;
  wordCount: number;
  keyword: { tokens: string[]; matched: string[]; missing: string[]; ratio: number; passed: boolean } | null;
  recommendations: string[];
};

const STORAGE_KEY = "lsh-cv-check-v2";

const SAMPLE_CV = `RANI PUTRI
Padang, Sumatera Barat | 0812-3456-7890 | rani.putri@email.com | linkedin.com/in/raniputri

RINGKASAN PROFIL
Admin operasional dengan pengalaman magang 6 bulan di bidang administrasi, pengarsipan dokumen, dan pelayanan pelanggan. Terbiasa menggunakan Microsoft Excel dan Word, teliti dalam data, serta mampu bekerja sama dalam tim.

PENGALAMAN
Magang Admin Operasional - PT Andalas Distribusi, Padang (Januari 2025 - Juni 2025)
- Mengelola arsip dan input data 300+ dokumen pengiriman per bulan ke Microsoft Excel.
- Membuat rekap laporan harian yang mempercepat proses pelaporan tim dari 3 jam menjadi 1,5 jam.
- Melayani 30+ pelanggan per hari melalui telepon dan pesan tertulis serta menindaklanjuti keluhan hingga selesai.
Staf Administrasi - Himpunan Mahasiswa Manajemen Universitas Andalas (2023 - 2024)
- Menyusun proposal kegiatan dan laporan pertanggungjawaban untuk 5 program kerja.

PENDIDIKAN
S1 Manajemen - Universitas Andalas, Padang (2021 - 2025), IPK 3,62

KEHALIAN
- Microsoft Excel (VLOOKUP, pivot table), Microsoft Word, Google Sheets
- Pengarsipan dokumen, input data, korespondensi bisnis, pelayanan pelanggan

PENCAPAIAN DAN SERTIFIKASI
- Sertifikat Microsoft Office Specialist - Excel (2024)
- Juara 2 Lomba Karya Tulis Administrasi Kampus (2023)

BAHASA
Indonesia (bahasa ibu), Inggris (menengah)`;

const ACTION_VERBS = [
  "memimpin",
  "mengelola",
  "mengatur",
  "membuat",
  "membangun",
  "merancang",
  "mengembangkan",
  "meningkatkan",
  "menurunkan",
  "mengurangi",
  "mempercepat",
  "menganalisis",
  "mengevaluasi",
  "menyelesaikan",
  "mengoordinasikan",
  "mengkoordinasikan",
  "melayani",
  "menangani",
  "mencapai",
  "meluncurkan",
  "mengimplementasikan",
  "mengoptimalkan",
  "berkolaborasi",
  "menyusun",
  "mendukung",
  "memasarkan",
  "menjual",
  "mengajar",
  "melatih",
  "menguji",
  "memelihara",
  "mendokumentasikan",
  "mengoperasikan",
  "menindaklanjuti",
];

const STOPWORDS = new Set([
  "dan",
  "atau",
  "serta",
  "yang",
  "untuk",
  "dengan",
  "sebagai",
  "seorang",
  "pada",
  "dari",
  "the",
  "and",
  "for",
  "with",
  "of",
  "in",
  "to",
]);

function extractKeywords(role: string) {
  return Array.from(
    new Set(
      role
        .toLowerCase()
        .split(/[^a-z0-9]+/)
        .filter((token) => token.length >= 3 && !STOPWORDS.has(token) && !/^\d+$/.test(token)),
    ),
  );
}

export function analyzeCv(cv: string, targetRole: string): CvReport {
  const raw = cv.trim();
  const normalized = raw.toLowerCase();
  const compact = normalized.replace(/[\s\-().]/g, "");
  const lines = raw.split(/\r?\n/);
  const bulletCount = lines.filter((line) => /^\s*([-*•▪◦]|\d+[.)])\s+/.test(line)).length;
  const wordCount = raw ? raw.split(/\s+/).filter(Boolean).length : 0;
  const yearsFound = /\b(19|20)\d{2}\b/.test(raw);
  const firstPersonCount = (normalized.match(/\bsaya\b/g) ?? []).length;
  const actionCount = ACTION_VERBS.filter((verb) => normalized.includes(verb)).length;
  const hasMetric =
    /\d+(?:[.,]\d+)?\s?(?:%|persen)/.test(normalized) ||
    /\brp\.?\s?\d[\d.,]*/.test(normalized) ||
    /\b\d+\+?\s?(orang|klien|proyek|transaksi|unit|kali|jam|hari|bulan|tahun|poin|pelanggan|user|nasabah|siswa|dokumen|laporan|produk|toko|cabang)\b/.test(
      normalized,
    );

  const hasEmail = /[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}/.test(normalized);
  const hasPhone = /(?:\+?62|0)8\d{7,12}/.test(compact);
  const hasProfile = /\b(profil|ringkasan|tentang saya|summary|objective)\b/.test(normalized);
  const hasExperience = /\b(pengalaman|magang|internship|organisasi|freelance|pekerjaan)\b/.test(normalized);
  const hasEducation = /\b(pendidikan|universitas|sekolah|smk|sma|d3|d4|s1|sarjana|bachelor|akademi)\b/.test(normalized);
  const hasSkills = /\b(keahlian|keterampilan|skill|skills|kompetensi|menguasai)\b/.test(normalized);
  const hasAchievement = /\b(pencapaian|prestasi|penghargaan|sertifikat|sertifikasi|achievement|award|juara)\b/.test(normalized);
  const hasLengthIdeal = wordCount >= 250 && wordCount <= 900;
  const hasStructure = bulletCount >= 3;

  const tokens = extractKeywords(targetRole);
  const keyword =
    tokens.length > 0
      ? (() => {
          const matched = tokens.filter((token) => normalized.includes(token));
          const missing = tokens.filter((token) => !matched.includes(token));
          const ratio = matched.length / tokens.length;
          return { tokens, matched, missing, ratio, passed: raw !== "" && ratio >= 0.6 };
        })()
      : null;

  const checks: CheckResult[] = [
    {
      id: "email",
      label: "Alamat email",
      weight: 6,
      passed: hasEmail,
      detail: hasEmail ? "Email ditemukan." : "Email belum ditemukan.",
      tip: "Tambahkan email profesional, misalnya nama@email.com.",
    },
    {
      id: "phone",
      label: "Nomor telepon",
      weight: 6,
      passed: hasPhone,
      detail: hasPhone ? "Nomor telepon ditemukan." : "Nomor telepon belum ditemukan.",
      tip: "Tambahkan nomor HP aktif yang bisa dihubungi, misalnya 0812-xxxx-xxxx.",
    },
    {
      id: "profile",
      label: "Ringkasan profil",
      weight: 10,
      passed: hasProfile,
      detail: hasProfile ? "Bagian ringkasan ditemukan." : "Ringkasan profil belum ada.",
      tip: "Tambahkan 2-3 baris ringkasan: posisi yang dituju, pengalaman utama, dan keahlian inti.",
    },
    {
      id: "experience",
      label: "Pengalaman kerja / organisasi",
      weight: 14,
      passed: hasExperience,
      detail: hasExperience ? "Pengalaman ditemukan." : "Pengalaman belum ditemukan.",
      tip: "Tulis pengalaman kerja, magang, organisasi, atau proyek lengkap dengan nama tempat dan tahun.",
    },
    {
      id: "education",
      label: "Pendidikan",
      weight: 10,
      passed: hasEducation,
      detail: hasEducation ? "Pendidikan ditemukan." : "Pendidikan belum ditemukan.",
      tip: "Cantumkan jenjang, jurusan, institusi, dan tahun lulus.",
    },
    {
      id: "skills",
      label: "Keahlian",
      weight: 10,
      passed: hasSkills,
      detail: hasSkills ? "Keahlian ditemukan." : "Bagian keahlian belum ditemukan.",
      tip: "Buat bagian Keahlian berisi keterampilan teknis dan tools yang relevan dengan posisi.",
    },
    {
      id: "achievement",
      label: "Pencapaian / sertifikasi",
      weight: 8,
      passed: hasAchievement,
      detail: hasAchievement ? "Pencapaian atau sertifikasi ditemukan." : "Pencapaian atau sertifikasi belum ada.",
      tip: "Sertakan prestasi, penghargaan, atau sertifikat pelatihan yang relevan.",
    },
    {
      id: "metrics",
      label: "Hasil terukur (angka)",
      weight: 8,
      passed: hasMetric,
      detail: hasMetric ? "Angka hasil kerja ditemukan." : "Belum ada angka hasil kerja.",
      tip: "Ganti pernyataan umum dengan angka, misalnya 'meningkatkan penjualan 20%' atau 'melayani 50 pelanggan per hari'.",
    },
    {
      id: "actions",
      label: "Kata aksi",
      weight: 8,
      passed: actionCount >= 2,
      detail: actionCount >= 2 ? `${actionCount} kata aksi ditemukan.` : `Baru ${actionCount} kata aksi ditemukan (minimal 2).`,
      tip: "Awali poin pengalaman dengan kata aksi: mengelola, meningkatkan, menyusun, menangani, dan sejenisnya.",
    },
    {
      id: "length",
      label: "Panjang CV ideal",
      weight: 6,
      passed: hasLengthIdeal,
      detail: hasLengthIdeal
        ? `${wordCount} kata, sudah ideal.`
        : wordCount === 0
          ? "Belum ada isi CV."
          : `${wordCount} kata (idealnya 250-900 kata).`,
      tip:
        wordCount > 900
          ? "CV cukup panjang. Ringkas poin agar fokus pada 1-2 halaman."
          : "Tambahkan detail pengalaman, keahlian, dan pencapaian agar CV lebih meyakinkan.",
    },
    {
      id: "structure",
      label: "Struktur mudah dipindai",
      weight: 6,
      passed: hasStructure,
      detail: hasStructure ? `${bulletCount} poin terdeteksi.` : `${bulletCount} poin terdeteksi (minimal 3).`,
      tip: "Pecah pengalaman menjadi poin-poin singkat agar mudah dibaca manusia dan sistem rekrutmen.",
    },
  ];

  if (keyword) {
    checks.push({
      id: "keywords",
      label: "Kata kunci posisi target",
      weight: 8,
      passed: keyword.passed,
      detail: `${keyword.matched.length} dari ${keyword.tokens.length} kata kunci ditemukan.`,
      tip:
        keyword.missing.length > 0
          ? `Tambahkan kata kunci yang belum muncul: ${keyword.missing.join(", ")}.`
          : "Kata kunci utama posisi sudah muncul di CV.",
    });
  }

  const denominator = checks.reduce((sum, check) => sum + check.weight, 0);
  const earned = checks.reduce((sum, check) => sum + (check.passed ? check.weight : 0), 0);
  const score = raw ? Math.min(100, Math.round((earned / denominator) * 100)) : 0;
  const passedCount = checks.filter((check) => check.passed).length;

  const level: CvReport["level"] =
    score === 0
      ? { label: "Belum ada isi CV", tone: "neutral" }
      : score >= 85
        ? { label: "Siap dikirim", tone: "success" }
        : score >= 70
          ? { label: "Cukup baik, perlu sedikit perbaikan", tone: "warning" }
          : { label: "Perlu diperbaiki", tone: "danger" };

  const recommendations: string[] = checks.filter((check) => !check.passed).map((check) => check.tip);
  if (raw) {
    if (!/\b(linkedin|github|behance|portofolio|portfolio|https?:\/\/)\b/.test(normalized)) {
      recommendations.push("Tambahkan tautan LinkedIn atau portofolio agar perekrut dapat melihat profil Anda.");
    }
    if (!yearsFound) {
      recommendations.push("Cantumkan tahun pada pendidikan dan pengalaman kerja.");
    }
    if (firstPersonCount > 3) {
      recommendations.push("Kurangi kata ganti 'saya' di dalam CV. Tulis pengalaman secara langsung, misalnya 'Mengelola arsip...'.");
    }
  }

  return {
    score,
    level,
    checks,
    passedCount,
    wordCount,
    keyword,
    recommendations: Array.from(new Set(recommendations)),
  };
}

function buildReportBlocks(report: CvReport, role: string): DocBlock[] {
  const blocks: DocBlock[] = [
    { type: "title", text: "Laporan Pemeriksaan CV" },
    {
      type: "subtitle",
      text: `${role.trim() ? `Posisi target: ${role.trim()} | ` : ""}Dianalisis ${new Date().toLocaleDateString("id-ID", { day: "numeric", month: "long", year: "numeric" })}`,
    },
    { type: "heading", text: "Skor kesiapan" },
    { type: "paragraph", text: `${report.score}/100 - ${report.level.label}` },
    {
      type: "bullets",
      items: [
        `Jumlah kata: ${report.wordCount}`,
        `${report.passedCount} dari ${report.checks.length} pemeriksaan lulus`,
        ...(report.keyword
          ? [`Kata kunci posisi: ${report.keyword.matched.length}/${report.keyword.tokens.length} ditemukan`]
          : []),
      ],
    },
    { type: "heading", text: "Daftar pemeriksaan" },
  ];
  for (const check of report.checks) {
    blocks.push({
      type: "keyValue",
      label: `${check.passed ? "Lulus" : "Perlu perhatian"} - ${check.label}`,
      value: check.detail,
    });
  }
  if (report.keyword) {
    blocks.push(
      { type: "heading", text: "Kata kunci posisi target" },
      { type: "keyValue", label: "Ditemukan", value: report.keyword.matched.join(", ") || "-" },
      { type: "keyValue", label: "Belum ditemukan", value: report.keyword.missing.join(", ") || "-" },
    );
  }
  blocks.push({ type: "heading", text: "Saran perbaikan" });
  if (report.recommendations.length > 0) {
    blocks.push({ type: "bullets", items: report.recommendations });
  } else {
    blocks.push({ type: "paragraph", text: "Tidak ada saran besar. CV Anda sudah memenuhi pemeriksaan dasar." });
  }
  blocks.push(
    { type: "divider" },
    {
      type: "paragraph",
      text: "Catatan: pemeriksaan ini memakai aturan dasar dan bukan penilaian resmi sistem ATS. Selalu sesuaikan CV dengan lowongan yang dituju.",
    },
  );
  return blocks;
}

const levelStyles: Record<CvReport["level"]["tone"], string> = {
  success: "bg-[#E7F7F0] text-success",
  warning: "bg-[#FEF3C7] text-[#8A5A00]",
  danger: "bg-[#FDECEE] text-danger",
  neutral: "bg-surface-soft text-ink-muted",
};

export function CvCheckTool() {
  const [cv, setCv] = useState("");
  const [targetRole, setTargetRole] = useState("");
  const [ready, setReady] = useState(false);
  const { toast } = useToast();

  useEffect(() => {
    const saved = readStorage<{ cv?: string; targetRole?: string } | null>(STORAGE_KEY, null);
    if (saved && typeof saved === "object") {
      if (typeof saved.cv === "string") setCv(saved.cv);
      if (typeof saved.targetRole === "string") setTargetRole(saved.targetRole);
    }
    setReady(true);
  }, []);

  useEffect(() => {
    if (!ready) return;
    writeStorage(STORAGE_KEY, { cv, targetRole });
  }, [cv, targetRole, ready]);

  const report = useMemo(() => analyzeCv(cv, targetRole), [cv, targetRole]);
  const hasContent = cv.trim().length > 0;

  async function handleDownload(format: "pdf" | "docx") {
    if (!hasContent) {
      toast("Tempel isi CV terlebih dahulu sebelum mengunduh laporan.", "error");
      return;
    }
    const filename = `Laporan-Cek-CV-${slugForFile(targetRole || "umum")}`;
    try {
      const blocks = buildReportBlocks(report, targetRole);
      if (format === "pdf") {
        await downloadPdf(`${filename}.pdf`, blocks, { title: "Laporan Pemeriksaan CV" });
        toast("Laporan PDF berhasil diunduh.", "success");
      } else {
        await downloadDocx(`${filename}.docx`, blocks, { title: "Laporan Pemeriksaan CV" });
        toast("Laporan Word berhasil diunduh.", "success");
      }
    } catch {
      toast(`Gagal membuat laporan ${format === "pdf" ? "PDF" : "Word"}. Silakan coba lagi.`, "error");
    }
  }

  return (
    <div className="grid gap-6 lg:grid-cols-[1.05fr_.95fr]">
      <div className="card-base h-fit p-5 sm:p-6">
        <PanelHeader
          icon={FileSearch}
          title="Pemeriksa kesiapan CV"
          description="Tempel isi CV untuk melihat kelengkapan, struktur, kata aksi, hasil terukur, dan kecocokan kata kunci dengan posisi yang dituju."
        />
        <div className="mb-4">
          <Field
            label="Posisi target"
            value={targetRole}
            onChange={setTargetRole}
            placeholder="Contoh: Admin Operasional"
            optional
            hint="Isi agar kata kunci lowongan ikut dicocokkan dengan CV Anda."
          />
        </div>
        <label className="label-base" htmlFor="cv-text">
          Isi CV
        </label>
        <textarea
          id="cv-text"
          value={cv}
          onChange={(event) => setCv(event.target.value)}
          className="input-base min-h-[360px] resize-y leading-relaxed"
          placeholder="Tempel teks CV Anda di sini..."
        />
        <div className="mt-2 flex flex-wrap items-center justify-between gap-2">
          <p className="text-xs text-ink-muted">{report.wordCount} kata · Analisis hanya di perangkat Anda.</p>
          <div className="flex gap-2">
            {!hasContent && (
              <button type="button" onClick={() => setCv(SAMPLE_CV)} className="btn-outline px-3 py-1.5 text-xs">
                <Sparkles className="h-3.5 w-3.5" /> Muat contoh CV
              </button>
            )}
            {hasContent && (
              <button
                type="button"
                onClick={() => {
                  setCv("");
                  toast("Isi CV dikosongkan.", "info");
                }}
                className="btn-outline px-3 py-1.5 text-xs"
              >
                <RotateCcw className="h-3.5 w-3.5" /> Kosongkan
              </button>
            )}
          </div>
        </div>
        <p className="mt-4 rounded-xl border border-warning bg-[#FFF8E9] p-4 text-xs leading-relaxed text-[#8A5A00]">
          <Lightbulb className="mr-1 inline h-4 w-4" /> Pemeriksaan ini memakai aturan dasar yang umum dipakai perekrut dan sistem ATS. Hasilnya bukan penilaian resmi.
        </p>
      </div>

      <div className="space-y-4 sm:space-y-6">
        <div className="card-base p-5 sm:p-6">
          <p className="text-sm font-semibold text-ink-secondary">Skor kesiapan CV</p>
          <div className="mt-3 flex flex-wrap items-end gap-3">
            <span className="font-heading text-5xl font-extrabold text-brand-primary">{report.score}</span>
            <span className="mb-2 text-sm text-ink-secondary">/ 100</span>
            <span className={`mb-1.5 ml-auto rounded-full px-3 py-1 text-xs font-bold ${levelStyles[report.level.tone]}`}>{report.level.label}</span>
          </div>
          <div className="mt-4 h-2 overflow-hidden rounded-full bg-surface-soft">
            <div className="h-full rounded-full bg-brand-primary transition-all" style={{ width: `${report.score}%` }} />
          </div>
          <p className="mt-3 text-sm leading-relaxed text-ink-secondary">
            {hasContent
              ? `${report.passedCount} dari ${report.checks.length} pemeriksaan lulus. Periksa saran di bawah lalu unduh laporannya.`
              : "Tempel teks CV atau muat contoh untuk mulai memeriksa."}
          </p>
          <DownloadButtons className="mt-4" onPdf={() => handleDownload("pdf")} onWord={() => handleDownload("docx")} disabled={!hasContent} />
          {!hasContent && <p className="mt-2 text-xs text-ink-muted">Tombol unduh aktif setelah ada isi CV.</p>}
        </div>

        <div className="card-base p-5 sm:p-6">
          <h3 className="font-heading text-lg font-bold text-brand-navy">Daftar pemeriksaan</h3>
          <ul className="mt-4 space-y-3.5">
            {report.checks.map((check) => (
              <li key={check.id} className="flex items-start gap-3">
                {check.passed ? (
                  <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-success" />
                ) : (
                  <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-warning" />
                )}
                <div className="min-w-0 flex-1">
                  <p className={`text-sm font-semibold ${check.passed ? "text-ink" : "text-brand-navy"}`}>{check.label}</p>
                  <p className="mt-0.5 text-xs text-ink-secondary">{check.detail}</p>
                  {!check.passed && hasContent && <p className="mt-1 text-xs leading-relaxed text-ink-muted">{check.tip}</p>}
                </div>
                <span className={`shrink-0 text-xs font-semibold ${check.passed ? "text-success" : "text-ink-muted"}`}>
                  {check.passed ? "Lulus" : "Perbaiki"}
                </span>
              </li>
            ))}
          </ul>
        </div>

        {hasContent && (
          <div className="card-base p-5 sm:p-6">
            <h3 className="font-heading text-lg font-bold text-brand-navy">Saran perbaikan</h3>
            {report.recommendations.length > 0 ? (
              <ol className="mt-4 space-y-3">
                {report.recommendations.map((tip, index) => (
                  <li key={tip} className="flex gap-3 rounded-xl border border-line p-3.5">
                    <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-brand-soft text-xs font-bold text-brand-primary">
                      {index + 1}
                    </span>
                    <p className="text-sm leading-relaxed text-ink">{tip}</p>
                  </li>
                ))}
              </ol>
            ) : (
              <p className="mt-3 flex items-start gap-2.5 text-sm leading-relaxed text-ink-secondary">
                <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-success" />
                CV Anda sudah memenuhi pemeriksaan dasar. Sesuaikan kata kunci dan pengalaman untuk setiap lowongan yang dilamar.
              </p>
            )}
          </div>
        )}
        <LocalSaveNote text="Isi CV tersimpan sementara di browser ini agar tidak hilang saat berpindah tool." />
      </div>
    </div>
  );
}
