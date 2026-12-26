"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { Bookmark, ExternalLink, Flag, Send, Share2, Upload } from "lucide-react";
import { Modal } from "@/components/ui/modal";
import { useToast } from "@/components/ui/toast";
import type { Job, Resume } from "@/lib/types";
import { cn, isExpired } from "@/lib/utils";

type Props = {
  job: Job;
  saved: boolean;
  applicationsCount: number;
  resumes: Resume[];
  isLoggedIn: boolean;
  isSeeker: boolean;
};

export function JobDetailActions({ job, saved: initiallySaved, applicationsCount, resumes, isLoggedIn, isSeeker }: Props) {
  const router = useRouter();
  const { toast } = useToast();
  const [saved, setSaved] = useState(initiallySaved);
  const [applyOpen, setApplyOpen] = useState(false);
  const [applicationSubmitted, setApplicationSubmitted] = useState(false);
  const [reportOpen, setReportOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [coverLetter, setCoverLetter] = useState("");
  const [resumeId, setResumeId] = useState(resumes[0]?.id ?? "");
  const [report, setReport] = useState({ reporterName: "", reporterEmail: "", reason: "Lowongan mencurigakan / penipuan", details: "" });

  const expired = isExpired(job.deadline) || job.status !== "approved";

  function needAuth(message: string) {
    toast(message, "info");
    router.push(`/login?redirect=/lowongan/${job.slug}`);
  }

  async function toggleSave() {
    if (!isLoggedIn || !isSeeker) return needAuth("Masuk sebagai pencari kerja untuk menyimpan lowongan.");
    setBusy(true);
    try {
      const res = await fetch(`/api/jobs/${job.id}/save`, { method: saved ? "DELETE" : "POST" });
      const json = await res.json();
      if (!json.ok) throw new Error(json.error);
      setSaved(!saved);
      toast(saved ? "Lowongan dihapus dari tersimpan." : "Lowongan berhasil disimpan.");
    } catch (err) {
      toast(err instanceof Error ? err.message : "Gagal menyimpan lowongan.", "error");
    } finally {
      setBusy(false);
    }
  }

  async function submitApplication(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    try {
      const res = await fetch(`/api/jobs/${job.id}/apply`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ coverLetter, resumeId: resumeId || null }),
      });
      const json = await res.json();
      if (!json.ok) throw new Error(json.error);
      setApplyOpen(false);
      setApplicationSubmitted(true);
      router.refresh();
    } catch (err) {
      toast(err instanceof Error ? err.message : "Gagal mengirim lamaran.", "error");
    } finally {
      setBusy(false);
    }
  }

  async function submitReport(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    try {
      const res = await fetch("/api/reports", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...report, jobId: job.id, companyId: job.companyId }),
      });
      const json = await res.json();
      if (!json.ok) throw new Error(json.error);
      setReportOpen(false);
      toast("Terima kasih. Laporan Anda akan ditinjau tim moderasi.");
    } catch (err) {
      toast(err instanceof Error ? err.message : "Gagal mengirim laporan.", "error");
    } finally {
      setBusy(false);
    }
  }

  async function shareJob() {
    const url = window.location.href;
    try {
      await navigator.clipboard.writeText(url);
      toast("Tautan lowongan disalin ke papan klip.");
    } catch {
      toast("Salin tautan dari bilah alamat browser.", "info");
    }
  }

  return (
    <>
      <div className="flex flex-wrap items-center gap-2.5">
        {!expired && job.applicationMethod === "external" && job.externalUrl && (
          <a href={job.externalUrl} target="_blank" rel="noopener noreferrer" className="btn-primary flex-1 sm:flex-none">
            <ExternalLink className="h-4 w-4" /> Lamar di Situs Perusahaan
          </a>
        )}
        {!expired && job.applicationMethod !== "external" && (
          <button
            onClick={() => {
              if (!isLoggedIn || !isSeeker) return needAuth("Masuk sebagai pencari kerja untuk melamar lowongan ini.");
              if (applicationsCount > 0) return toast("Anda sudah melamar lowongan ini.", "info");
              setApplyOpen(true);
            }}
            disabled={applicationsCount > 0}
            className={cn("btn-primary flex-1 sm:flex-none", applicationsCount > 0 && "opacity-60")}
          >
            <Send className="h-4 w-4" />
            {applicationsCount > 0 ? "Sudah Melamar" : "Lamar Sekarang"}
          </button>
        )}
        <button onClick={toggleSave} disabled={busy} className={cn("btn-outline px-4", saved && "border-brand-primary bg-brand-soft")}>
          <Bookmark className={cn("h-4 w-4", saved && "fill-current text-brand-primary")} />
          {saved ? "Tersimpan" : "Simpan"}
        </button>
        <button onClick={shareJob} className="btn-outline px-4" aria-label="Bagikan lowongan">
          <Share2 className="h-4 w-4" /> <span className="hidden sm:inline">Bagikan</span>
        </button>
        <button onClick={() => setReportOpen(true)} className="btn-ghost px-3 text-ink-secondary hover:text-danger" aria-label="Lapor lowongan">
          <Flag className="h-4 w-4" /> <span className="hidden sm:inline">Lapor</span>
        </button>
      </div>

      <Modal open={applyOpen} onClose={() => setApplyOpen(false)} title="Kirim Lamaran" description={job.title}>
        <form onSubmit={submitApplication} className="space-y-4">
          <div>
            <label className="label-base">Pilih CV</label>
            {resumes.length > 0 ? (
              <select value={resumeId} onChange={(e) => setResumeId(e.target.value)} className="input-base">
                <option value="">Lamar tanpa CV</option>
                {resumes.map((r) => (
                  <option key={r.id} value={r.id}>{r.fileName}</option>
                ))}
              </select>
            ) : (
              <div className="rounded-xl border border-dashed border-line bg-surface-soft p-4 text-sm text-ink-secondary">
                <p>Belum ada CV terunggah.</p>
                <Link href="/dashboard/cv" className="mt-2 inline-flex items-center gap-1.5 font-semibold text-brand-primary hover:underline">
                  <Upload className="h-4 w-4" /> Unggah CV terlebih dahulu
                </Link>
              </div>
            )}
          </div>
          <div>
            <label className="label-base">Surat Pengantar / Pesan Singkat (opsional)</label>
            <textarea
              value={coverLetter}
              onChange={(e) => setCoverLetter(e.target.value)}
              rows={5}
              maxLength={2000}
              placeholder="Perkenalkan diri secara singkat dan jelaskan ketertarikan Anda pada posisi ini…"
              className="input-base resize-y"
            />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button type="button" onClick={() => setApplyOpen(false)} className="btn-outline">Batal</button>
            <button type="submit" disabled={busy} className="btn-primary">{busy ? "Mengirim…" : "Kirim Lamaran"}</button>
          </div>
        </form>
      </Modal>

      <Modal
        open={applicationSubmitted}
        onClose={() => setApplicationSubmitted(false)}
        title="Lamaran berhasil dikirim"
        description="Lamaran Anda sudah tercatat di LokerSumbarHub."
      >
        <div className="text-center">
          <Image
            src="/images/sumbarhub/cheerful-success-celebration-with-cat-and-laptop.webp"
            alt="Pengguna merayakan keberhasilan mengirim lamaran"
            width={280}
            height={187}
            sizes="280px"
            className="mx-auto h-auto w-56 object-contain"
          />
          <p className="mt-2 text-sm leading-relaxed text-ink-secondary">
            Pantau perubahan status dan tindak lanjut perusahaan dari dashboard lamaran Anda.
          </p>
          <div className="mt-5 flex flex-wrap justify-center gap-2">
            <Link
              href="/dashboard/lamaran"
              onClick={() => setApplicationSubmitted(false)}
              className="btn-primary"
            >
              Lihat Lamaran
            </Link>
            <button type="button" onClick={() => setApplicationSubmitted(false)} className="btn-outline">
              Selesai
            </button>
          </div>
        </div>
      </Modal>

      <Modal open={reportOpen} onClose={() => setReportOpen(false)} title="Lapor Lowongan Mencurigakan" description="Laporan Anda membantu menjaga LokerSumbarHub tetap aman.">
        <form onSubmit={submitReport} className="space-y-4">
          <div className="rounded-xl border border-warning/30 bg-[#FFF8E9] p-3 text-xs leading-relaxed text-[#8A5A00]">
            Jangan pernah membayar biaya pendaftaran atau rekrutmen kepada pihak yang tidak dapat diverifikasi.
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className="label-base">Nama</label>
              <input required value={report.reporterName} onChange={(e) => setReport({ ...report, reporterName: e.target.value })} className="input-base" placeholder="Nama lengkap" />
            </div>
            <div>
              <label className="label-base">Email</label>
              <input required type="email" value={report.reporterEmail} onChange={(e) => setReport({ ...report, reporterEmail: e.target.value })} className="input-base" placeholder="nama@email.com" />
            </div>
          </div>
          <div>
            <label className="label-base">Alasan</label>
            <select value={report.reason} onChange={(e) => setReport({ ...report, reason: e.target.value })} className="input-base">
              <option>Lowongan mencurigakan / penipuan</option>
              <option>Informasi tidak sesuai</option>
              <option>Lowongan kedaluwarsa</option>
              <option>Perusahaan tidak dapat diverifikasi</option>
              <option>Lainnya</option>
            </select>
          </div>
          <div>
            <label className="label-base">Detail laporan</label>
            <textarea required minLength={10} rows={4} value={report.details} onChange={(e) => setReport({ ...report, details: e.target.value })} className="input-base resize-y" placeholder="Jelaskan hal yang mencurigakan…" />
          </div>
          <div className="flex justify-end gap-2">
            <button type="button" onClick={() => setReportOpen(false)} className="btn-outline">Batal</button>
            <button type="submit" disabled={busy} className="btn-primary">{busy ? "Mengirim…" : "Kirim Laporan"}</button>
          </div>
        </form>
      </Modal>
    </>
  );
}
