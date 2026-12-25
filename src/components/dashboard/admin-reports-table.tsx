"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Eye } from "lucide-react";
import { Modal } from "@/components/ui/modal";
import { useToast } from "@/components/ui/toast";
import type { JobReport } from "@/lib/types";
import { formatShortDate } from "@/lib/utils";

const STATUS_LABELS: Record<JobReport["status"], string> = {
  new: "Baru",
  reviewing: "Ditinjau",
  resolved: "Selesai",
  dismissed: "Ditolak",
};

export function AdminReportsTable({ reports }: { reports: JobReport[] }) {
  const { toast } = useToast();
  const router = useRouter();
  const [detail, setDetail] = useState<JobReport | null>(null);
  const [note, setNote] = useState("");
  const [busy, setBusy] = useState(false);

  async function update(reportId: string, status: JobReport["status"], adminNote: string) {
    setBusy(true);
    try {
      const res = await fetch("/api/admin/reports", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ reportId, status, adminNote }),
      });
      const json = await res.json();
      if (!json.ok) throw new Error(json.error);
      toast("Status laporan diperbarui.");
      setDetail(null);
      router.refresh();
    } catch (err) {
      toast(err instanceof Error ? err.message : "Gagal memperbarui laporan.", "error");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="card-base overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full text-left text-xs">
          <thead className="bg-surface-soft text-[11px] font-bold uppercase tracking-wider text-ink-secondary">
            <tr><th className="px-5 py-3.5">Alasan</th><th className="px-5 py-3.5">Pelapor</th><th className="px-5 py-3.5">Tanggal</th><th className="px-5 py-3.5">Status</th><th className="px-5 py-3.5 text-right">Aksi</th></tr>
          </thead>
          <tbody className="divide-y divide-line">
            {reports.map((r) => (
              <tr key={r.id} className="hover:bg-surface-soft/50">
                <td className="px-5 py-4 font-bold text-brand-navy">{r.reason}</td>
                <td className="px-5 py-4 text-ink-secondary">{r.reporterName} · {r.reporterEmail}</td>
                <td className="px-5 py-4 whitespace-nowrap text-ink-secondary">{formatShortDate(r.createdAt)}</td>
                <td className="px-5 py-4">
                  <span className={`inline-flex rounded-lg px-2.5 py-1 text-[11px] font-semibold ${r.status === "resolved" ? "bg-[#E7F7F0] text-success" : r.status === "dismissed" ? "bg-surface-soft text-ink-secondary" : "bg-[#FEF3C7] text-[#B45309]"}`}>{STATUS_LABELS[r.status]}</span>
                </td>
                <td className="px-5 py-4 text-right">
                  <button onClick={() => { setDetail(r); setNote(r.adminNote ?? ""); }} className="inline-flex items-center gap-1 rounded-lg border border-line px-2.5 py-1.5 font-semibold text-brand-primary hover:bg-brand-soft"><Eye className="h-3.5 w-3.5" /> Tinjau</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <Modal open={detail !== null} onClose={() => setDetail(null)} title="Detail Laporan" className="sm:max-w-xl">
        {detail && (
          <div className="space-y-4 text-xs">
            <div className="rounded-xl bg-surface-soft p-4">
              <p className="font-heading text-sm font-bold text-brand-navy">{detail.reason}</p>
              <p className="mt-1 text-ink-secondary">{detail.reporterName} · {detail.reporterEmail} · {formatShortDate(detail.createdAt)}</p>
              <p className="mt-3 whitespace-pre-line leading-relaxed text-ink">{detail.details}</p>
            </div>
            <label className="label-base">Catatan Penanganan Admin</label>
            <textarea rows={3} value={note} onChange={(e) => setNote(e.target.value)} className="input-base resize-y py-2" />
            <div className="flex flex-wrap justify-end gap-2">
              <button disabled={busy} onClick={() => update(detail.id, "dismissed", note)} className="btn-outline">Tolak Laporan</button>
              <button disabled={busy} onClick={() => update(detail.id, "reviewing", note)} className="btn-outline">Tandai Ditinjau</button>
              <button disabled={busy} onClick={() => update(detail.id, "resolved", note)} className="btn-primary">Selesaikan</button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
