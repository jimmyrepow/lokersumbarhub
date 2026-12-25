"use client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Download, FileSpreadsheet, Upload } from "lucide-react";
import { Modal } from "@/components/ui/modal";
import { useToast } from "@/components/ui/toast";

type FailedRow = { row: number; errors: string[] };

type ImportResult = {
  created: number;
  failed: FailedRow[];
  message: string;
};

export function JobImportModal({ variant = "outline", label = "Impor Excel/CSV" }: { variant?: "outline" | "primary"; label?: string }) {
  const { toast } = useToast();
  const router = useRouter();
  const inputRef = useRef<HTMLInputElement>(null);
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [fileName, setFileName] = useState("");
  const [result, setResult] = useState<ImportResult | null>(null);

  async function handleFile(file: File) {
    if (!/\.(csv|txt)$/i.test(file.name)) {
      toast("Simpan berkas Excel sebagai CSV terlebih dahulu.", "error");
      return;
    }
    if (file.size > 2 * 1024 * 1024) {
      toast("Ukuran berkas maksimal 2 MB.", "error");
      return;
    }
    setBusy(true);
    setResult(null);
    setFileName(file.name);
    try {
      const text = await file.text();
      const res = await fetch("/api/jobs/import", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ csv: text }),
      });
      const json = await res.json();
      if (!json.ok) {
        const rowErrors: FailedRow[] = Object.entries(json.fieldErrors ?? {}).map(([key, message]) => ({
          row: Number(key.replace(/\D/g, "")) || 0,
          errors: [String(message)],
        }));
        if (rowErrors.length > 0) setResult({ created: 0, failed: rowErrors, message: json.error });
        throw new Error(json.error || "Gagal mengimpor lowongan.");
      }
      setResult(json.data as ImportResult);
      toast(json.data.message);
      router.refresh();
    } catch (err) {
      toast(err instanceof Error ? err.message : "Gagal mengimpor lowongan.", "error");
    } finally {
      setBusy(false);
      if (inputRef.current) inputRef.current.value = "";
    }
  }

  return (
    <>
      <button type="button" onClick={() => { setOpen(true); setResult(null); setFileName(""); }} className={variant === "primary" ? "btn-primary" : "btn-outline"}>
        <FileSpreadsheet className="h-4 w-4" /> {label}
      </button>

      <Modal open={open} onClose={() => setOpen(false)} title="Impor Lowongan dari Excel/CSV" description="Tambahkan banyak lowongan sekaligus dari spreadsheet." className="sm:max-w-xl">
        <div className="space-y-4 text-sm">
          <ol className="list-decimal space-y-1.5 rounded-xl bg-surface-soft p-4 pl-8 text-xs leading-relaxed text-ink-secondary">
            <li>Unduh template CSV di bawah, lalu isi menggunakan Excel atau Google Sheets.</li>
            <li>Simpan berkas sebagai <strong>CSV UTF-8 (Comma delimited)</strong>.</li>
            <li>Pisahkan beberapa nilai dalam satu kolom (tanggung jawab, persyaratan, keterampilan, benefit) dengan tanda <code className="rounded bg-white px-1">|</code>.</li>
            <li>Unggah berkas. Lowongan yang valid akan masuk antrean moderasi admin.</li>
          </ol>

          <div className="flex flex-wrap gap-2">
            <a href="/api/jobs/import" download className="btn-outline px-4 py-2 text-xs">
              <Download className="h-4 w-4" /> Unduh Template CSV
            </a>
            <input
              ref={inputRef}
              type="file"
              accept=".csv,text/csv,.txt"
              className="hidden"
              onChange={(e) => e.target.files?.[0] && handleFile(e.target.files[0])}
            />
            <button type="button" disabled={busy} onClick={() => inputRef.current?.click()} className="btn-primary px-4 py-2 text-xs">
              <Upload className="h-4 w-4" /> {busy ? "Mengimpor…" : "Pilih Berkas CSV"}
            </button>
          </div>

          {fileName && <p className="text-xs text-ink-secondary">Berkas dipilih: <strong>{fileName}</strong></p>}

          {result && (
            <div className="space-y-3 rounded-xl border border-line p-4 text-xs">
              <p className="font-semibold text-brand-navy">
                {result.created} lowongan berhasil diimpor{failedCount(result) > 0 ? `, ${failedCount(result)} baris dilewati` : ""}.
              </p>
              {result.failed.length > 0 && (
                <div className="max-h-48 space-y-2 overflow-y-auto">
                  {result.failed.map((f) => (
                    <div key={f.row} className="rounded-lg border border-danger/25 bg-[#FDECEE] p-2.5 text-danger">
                      <p className="font-bold">Baris {f.row}</p>
                      <p className="mt-0.5">{f.errors.join(" · ")}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </Modal>
    </>
  );
}

function failedCount(result: ImportResult): number {
  return result.failed.length;
}
