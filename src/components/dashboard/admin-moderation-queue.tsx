"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Modal } from "@/components/ui/modal";
import { useToast } from "@/components/ui/toast";
import type { Company, Job } from "@/lib/types";
import { formatShortDate } from "@/lib/utils";

type Row = { job: Job; company?: Company };

export function AdminModerationQueue({ rows }: { rows: Row[] }) {
  const { toast } = useToast();
  const router = useRouter();
  const [target, setTarget] = useState<{ row: Row; action: string } | null>(null);
  const [note, setNote] = useState("");
  const [busy, setBusy] = useState(false);

  async function apply() {
    if (!target) return;
    setBusy(true);
    try {
      const res = await fetch("/api/admin/moderation", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ jobId: target.row.job.id, action: target.action, note }),
      });
      const json = await res.json();
      if (!json.ok) throw new Error(json.error);
      toast(json.data.message);
      setTarget(null);
      setNote("");
      router.refresh();
    } catch (err) {
      toast(err instanceof Error ? err.message : "Gagal memproses moderasi.", "error");
    } finally {
      setBusy(false);
    }
  }

  const actionLabels: Record<string, string> = {
    approve: "Setujui & Tayangkan",
    revision: "Minta Revisi",
    reject: "Tolak Lowongan",
    suspend: "Tangguhkan",
    delete: "Hapus Permanen",
    feature: "Jadikan Unggulan",
    unfeature: "Hapus dari Unggulan",
  };

  return (
    <div className="card-base overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full text-left text-xs">
          <thead className="bg-surface-soft text-[11px] font-bold uppercase tracking-wider text-ink-secondary">
            <tr><th className="px-5 py-3.5">Lowongan</th><th className="px-5 py-3.5">Perusahaan</th><th className="px-5 py-3.5">Diajukan</th><th className="px-5 py-3.5">Status</th><th className="px-5 py-3.5 text-right">Keputusan</th></tr>
          </thead>
          <tbody className="divide-y divide-line">
            {rows.map(({ job, company }) => (
              <tr key={job.id} className="hover:bg-surface-soft/50">
                <td className="px-5 py-4">
                  <p className="font-bold text-brand-navy">{job.title}</p>
                  <p className="mt-0.5 text-ink-secondary">{job.location} · {job.employmentType}</p>
                  {job.isDemo && <span className="mt-1 inline-block rounded bg-brand-soft px-1.5 py-0.5 text-[10px] font-bold text-brand-primary">Data Demo</span>}
                </td>
                <td className="px-5 py-4 text-ink-secondary">{company?.name ?? "-"}</td>
                <td className="px-5 py-4 whitespace-nowrap text-ink-secondary">{formatShortDate(job.publishedAt || job.createdAt)}</td>
                <td className="px-5 py-4 font-semibold capitalize text-ink">{job.status}</td>
                <td className="px-5 py-4 whitespace-nowrap text-right">
                  <div className="inline-flex flex-wrap justify-end gap-1.5">
                    {job.status !== "approved" && <button onClick={() => { setTarget({ row: { job, company }, action: "approve" }); setNote(""); }} className="rounded-lg bg-success/10 px-2.5 py-1.5 font-semibold text-success hover:bg-success/20">Setujui</button>}
                    <button onClick={() => { setTarget({ row: { job, company }, action: "revision" }); setNote(""); }} className="rounded-lg border border-line px-2.5 py-1.5 font-semibold text-ink hover:bg-surface-soft">Revisi</button>
                    <button onClick={() => { setTarget({ row: { job, company }, action: "reject" }); setNote(""); }} className="rounded-lg bg-danger/10 px-2.5 py-1.5 font-semibold text-danger hover:bg-danger/20">Tolak</button>
                    <button onClick={() => { setTarget({ row: { job, company }, action: "delete" }); setNote(""); }} className="rounded-lg border border-danger/30 px-2.5 py-1.5 font-semibold text-danger hover:bg-danger/10">Hapus</button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <Modal open={target !== null} onClose={() => setTarget(null)} title={`${target ? actionLabels[target.action] : ""} Lowongan`} description={target?.row.job.title}>
        <div className="space-y-4">
          <p className="text-xs leading-relaxed text-ink-secondary">Tindakan ini akan dicatat pada audit log dan memicu pemberitahuan kepada perusahaan.</p>
          <div>
            <label className="label-base">Catatan Moderasi (opsional, ditampilkan ke perusahaan)</label>
            <textarea rows={3} value={note} onChange={(e) => setNote(e.target.value)} className="input-base resize-y py-2" placeholder="Contoh: Mohon lampirkan detail alamat kerja yang lebih jelas." />
          </div>
          <div className="flex justify-end gap-2">
            <button onClick={() => setTarget(null)} className="btn-outline">Batal</button>
            <button disabled={busy} onClick={apply} className={target?.action === "reject" || target?.action === "delete" ? "rounded-xl bg-danger px-5 py-2.5 text-sm font-semibold text-white" : "btn-primary"}>
              {busy ? "Memproses…" : "Konfirmasi"}
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
