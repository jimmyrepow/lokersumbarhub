"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import { Download, Eye, FileText, Trash2, Upload, Wand2 } from "lucide-react";
import { useToast } from "@/components/ui/toast";
import type { Resume } from "@/lib/types";

type ResumeMeta = Omit<Resume, "dataUrl" | "storagePath">;

function toMeta(resume: Resume): ResumeMeta {
  return {
    id: resume.id,
    userId: resume.userId,
    fileName: resume.fileName,
    mimeType: resume.mimeType,
    size: resume.size,
    createdAt: resume.createdAt,
  };
}

async function fetchResumeFile(id: string): Promise<{ dataUrl: string; fileName: string }> {
  const res = await fetch(`/api/resume/${encodeURIComponent(id)}`);
  const json = await res.json();
  if (!json.ok) throw new Error(json.error || "Gagal memuat berkas CV.");
  return json.data as { dataUrl: string; fileName: string };
}

function dataUrlToBlob(dataUrl: string): Blob {
  const [header, base64] = dataUrl.split(",");
  const mime = /:(.*?);/.exec(header)?.[1] ?? "application/pdf";
  const binary = atob(base64 ?? "");
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i += 1) bytes[i] = binary.charCodeAt(i);
  return new Blob([bytes], { type: mime });
}

export function CvManager({ initialResume }: { initialResume: Resume | null }) {
  const { toast } = useToast();
  const inputRef = useRef<HTMLInputElement>(null);
  const [resume, setResume] = useState<ResumeMeta | null>(initialResume ? toMeta(initialResume) : null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [previewOpen, setPreviewOpen] = useState(false);
  const [loadingPreview, setLoadingPreview] = useState(false);
  const [busy, setBusy] = useState(false);

  async function handleFile(file: File) {
    if (file.type !== "application/pdf" && !file.name.toLowerCase().endsWith(".pdf")) {
      toast("Hanya berkas PDF yang diperbolehkan.", "error");
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      toast("Ukuran CV maksimal 5 MB.", "error");
      return;
    }
    setBusy(true);
    try {
      const reader = new FileReader();
      const base64 = await new Promise<string>((resolve, reject) => {
        reader.onload = () => resolve(String(reader.result));
        reader.onerror = () => reject(new Error("Gagal membaca berkas"));
        reader.readAsDataURL(file);
      });
      const res = await fetch("/api/resume", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ fileName: file.name, mimeType: file.type || "application/pdf", size: file.size, dataUrl: base64 }),
      });
      const json = await res.json();
      if (!json.ok) throw new Error(json.error);
      setResume(json.data.resume);
      setPreviewUrl(null);
      setPreviewOpen(false);
      toast("CV berhasil diunggah.");
    } catch (err) {
      toast(err instanceof Error ? err.message : "Gagal mengunggah CV.", "error");
    } finally {
      setBusy(false);
      if (inputRef.current) inputRef.current.value = "";
    }
  }

  async function openPreview() {
    if (!resume) return;
    setPreviewOpen(true);
    if (previewUrl) return;
    setLoadingPreview(true);
    try {
      const file = await fetchResumeFile(resume.id);
      setPreviewUrl(file.dataUrl);
    } catch (err) {
      toast(err instanceof Error ? err.message : "Gagal memuat pratinjau CV.", "error");
      setPreviewOpen(false);
    } finally {
      setLoadingPreview(false);
    }
  }

  async function download() {
    if (!resume) return;
    setBusy(true);
    try {
      const file = await fetchResumeFile(resume.id);
      const blob = dataUrlToBlob(file.dataUrl);
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = file.fileName || resume.fileName;
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
    } catch (err) {
      toast(err instanceof Error ? err.message : "Gagal mengunduh CV.", "error");
    } finally {
      setBusy(false);
    }
  }

  async function remove() {
    setBusy(true);
    try {
      const res = await fetch("/api/resume", { method: "DELETE" });
      const json = await res.json();
      if (!json.ok) throw new Error(json.error);
      setResume(null);
      setPreviewUrl(null);
      setPreviewOpen(false);
      toast("CV berhasil dihapus.");
    } catch (err) {
      toast(err instanceof Error ? err.message : "Gagal menghapus CV.", "error");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="space-y-6">
      <div className="card-base p-6">
        <h2 className="font-heading text-base font-bold text-brand-navy">CV Terunggah</h2>
        {resume ? (
          <div className="mt-4 flex flex-col gap-4 rounded-xl border border-line bg-surface-soft p-5 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex min-w-0 items-center gap-3.5">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-brand-primary text-white"><FileText className="h-6 w-6" /></div>
              <div className="min-w-0">
                <p className="truncate text-sm font-bold text-brand-navy">{resume.fileName}</p>
                <p className="text-xs text-ink-secondary">{(resume.size / 1024).toFixed(0)} KB · PDF · Diunggah {new Date(resume.createdAt).toLocaleDateString("id-ID")}</p>
              </div>
            </div>
            <div className="flex flex-wrap gap-2">
              <button onClick={openPreview} disabled={busy} className="btn-outline px-3.5 py-2 text-xs"><Eye className="h-4 w-4" /> Pratinjau</button>
              <button onClick={download} disabled={busy} className="btn-outline px-3.5 py-2 text-xs"><Download className="h-4 w-4" /> Unduh</button>
              <button onClick={remove} disabled={busy} className="inline-flex items-center gap-1.5 rounded-xl border border-danger/30 px-3.5 py-2 text-xs font-semibold text-danger hover:bg-[#FDECEE]"><Trash2 className="h-4 w-4" /> Hapus</button>
            </div>
          </div>
        ) : (
          <div className="mt-4 rounded-xl border border-dashed border-line bg-surface-soft p-8 text-center">
            <FileText className="mx-auto h-9 w-9 text-ink-muted" />
            <p className="mt-3 text-sm font-semibold text-brand-navy">Belum ada CV terunggah</p>
            <p className="mt-1 text-xs text-ink-secondary">Unggah CV PDF maksimal 5 MB atau buat CV baru dengan CV Builder.</p>
          </div>
        )}

        <div className="mt-5 flex flex-wrap gap-3">
          <input ref={inputRef} type="file" accept="application/pdf,.pdf" onChange={(e) => e.target.files?.[0] && handleFile(e.target.files[0])} className="hidden" />
          <button onClick={() => inputRef.current?.click()} disabled={busy} className="btn-primary">
            <Upload className="h-4 w-4" /> {busy ? "Memproses…" : resume ? "Ganti CV" : "Unggah CV PDF"}
          </button>
          <Link href="/dashboard/cv-builder" className="btn-outline"><Wand2 className="h-4 w-4" /> Buat CV dengan CV Builder</Link>
        </div>
      </div>

      {previewOpen && (
        <div className="card-base overflow-hidden">
          <div className="flex items-center justify-between border-b border-line px-5 py-3">
            <p className="text-sm font-bold text-brand-navy">Pratinjau CV</p>
            <button onClick={() => setPreviewOpen(false)} className="text-xs font-semibold text-brand-primary">Tutup</button>
          </div>
          {loadingPreview ? (
            <div className="flex h-80 items-center justify-center text-sm text-ink-secondary">Memuat pratinjau…</div>
          ) : previewUrl ? (
            <iframe src={previewUrl} title="Pratinjau CV" className="h-[600px] w-full" />
          ) : null}
        </div>
      )}
    </div>
  );
}
