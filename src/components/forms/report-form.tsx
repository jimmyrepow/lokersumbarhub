"use client";

import { useState } from "react";
import { ShieldAlert } from "lucide-react";
import { useToast } from "@/components/ui/toast";
import { REPORT_REASONS } from "@/lib/constants";
import type { ReportReason } from "@/lib/types";

export function ReportForm() {
  const { toast } = useToast();
  const [busy, setBusy] = useState(false);
  const [form, setForm] = useState<{ reporterName: string; reporterEmail: string; jobUrl: string; reason: ReportReason; details: string }>({ reporterName: "", reporterEmail: "", jobUrl: "", reason: REPORT_REASONS[0], details: "" });

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    try {
      const res = await fetch("/api/reports", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const json = await res.json();
      if (!json.ok) throw new Error(json.error);
      toast(json.data.message);
      setForm({ reporterName: "", reporterEmail: "", jobUrl: "", reason: REPORT_REASONS[0], details: "" });
    } catch (err) {
      toast(err instanceof Error ? err.message : "Gagal mengirim laporan.", "error");
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      <div className="mb-6 flex items-start gap-3 rounded-card border border-warning/40 bg-[#FFF8E9] p-5 text-sm text-[#8A5A00]">
        <ShieldAlert className="mt-0.5 h-5 w-5 shrink-0" />
        <p><strong>Jangan pernah membayar biaya pendaftaran atau rekrutmen</strong> kepada pihak yang tidak dapat diverifikasi. Laporkan segera bila menemukan permintaan tersebut.</p>
      </div>
      <form onSubmit={submit} className="card-base space-y-5 p-6 sm:p-8">
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="label-base">Nama lengkap</label>
            <input required minLength={2} value={form.reporterName} onChange={(e) => setForm({ ...form, reporterName: e.target.value })} className="input-base" placeholder="Nama Anda" />
          </div>
          <div>
            <label className="label-base">Email</label>
            <input required type="email" value={form.reporterEmail} onChange={(e) => setForm({ ...form, reporterEmail: e.target.value })} className="input-base" placeholder="nama@email.com" />
          </div>
        </div>
        <div>
          <label className="label-base">Tautan lowongan (opsional)</label>
          <input value={form.jobUrl} onChange={(e) => setForm({ ...form, jobUrl: e.target.value })} className="input-base" placeholder="https://lokersumbarhub.id/lowongan/..." />
        </div>
        <div>
          <label className="label-base">Alasan laporan</label>
          <select value={form.reason} onChange={(e) => setForm({ ...form, reason: e.target.value as ReportReason })} className="input-base">
            {REPORT_REASONS.map((r) => <option key={r}>{r}</option>)}
          </select>
        </div>
        <div>
          <label className="label-base">Detail kejadian</label>
          <textarea required minLength={10} rows={6} value={form.details} onChange={(e) => setForm({ ...form, details: e.target.value })} className="input-base resize-y" placeholder="Jelaskan kronologi, pesan yang diterima, atau informasi yang mencurigakan…" />
        </div>
        <button type="submit" disabled={busy} className="btn-primary w-full sm:w-auto">{busy ? "Mengirim…" : "Kirim Laporan"}</button>
      </form>
    </>
  );
}
