"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Pencil, Trash2 } from "lucide-react";
import { Modal } from "@/components/ui/modal";
import { useToast } from "@/components/ui/toast";
import type { Job } from "@/lib/types";
import { formatShortDate } from "@/lib/utils";

export function EmployerJobsTable({ jobs, applicationCounts }: { jobs: Job[]; applicationCounts: Record<string, number> }) {
  const { toast } = useToast();
  const router = useRouter();
  const [busyId, setBusyId] = useState<string | null>(null);
  const [deleteId, setDeleteId] = useState<string | null>(null);

  const statusLabel: Record<string, string> = {
    draft: "Draf",
    pending: "Menunggu Moderasi",
    approved: "Tayang",
    rejected: "Ditolak",
    revision: "Perlu Revisi",
    expired: "Ditutup",
    suspended: "Ditangguhkan",
  };

  async function action(id: string, body: Record<string, unknown>) {
    setBusyId(id);
    try {
      const res = await fetch(`/api/jobs/${id}`, { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
      const json = await res.json();
      if (!json.ok) throw new Error(json.error);
      toast(json.data.message);
      router.refresh();
    } catch (err) {
      toast(err instanceof Error ? err.message : "Gagal memperbarui lowongan.", "error");
    } finally {
      setBusyId(null);
    }
  }

  async function remove(id: string) {
    setBusyId(id);
    try {
      const res = await fetch(`/api/jobs/${id}`, { method: "DELETE" });
      const json = await res.json();
      if (!json.ok) throw new Error(json.error);
      toast("Draf lowongan dihapus.");
      setDeleteId(null);
      router.refresh();
    } catch (err) {
      toast(err instanceof Error ? err.message : "Gagal menghapus lowongan.", "error");
    } finally {
      setBusyId(null);
    }
  }

  return (
    <div className="card-base overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full text-left text-xs">
          <thead className="bg-surface-soft text-[11px] font-bold uppercase tracking-wider text-ink-secondary">
            <tr>
              <th className="px-5 py-3.5">Lowongan</th>
              <th className="px-5 py-3.5">Status</th>
              <th className="px-5 py-3.5">Batas</th>
              <th className="px-5 py-3.5">Lamaran</th>
              <th className="px-5 py-3.5 text-right">Aksi</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {jobs.map((job) => (
              <tr key={job.id} className="hover:bg-surface-soft/50">
                <td className="px-5 py-4">
                  <p className="font-bold text-brand-navy">{job.title}</p>
                  <p className="mt-0.5 text-ink-secondary">{job.location} · {job.employmentType}</p>
                  {job.moderationNote && <p className="mt-1 rounded-lg bg-[#FEF3C7] px-2 py-1 text-[11px] text-[#92400E]">Catatan admin: {job.moderationNote}</p>}
                </td>
                <td className="px-5 py-4 whitespace-nowrap">
                  <span className={`inline-flex rounded-lg px-2.5 py-1 text-[11px] font-semibold ${
                    job.status === "approved" ? "bg-[#E7F7F0] text-success" :
                    job.status === "rejected" ? "bg-[#FDECEE] text-danger" :
                    job.status === "draft" || job.status === "expired" ? "bg-surface-soft text-ink-secondary" :
                    "bg-[#FEF3C7] text-[#B45309]"
                  }`}>{statusLabel[job.status] ?? job.status}</span>
                </td>
                <td className="px-5 py-4 whitespace-nowrap text-ink-secondary">{formatShortDate(job.deadline)}</td>
                <td className="px-5 py-4 font-semibold tabular-nums text-brand-navy">{applicationCounts[job.id] ?? 0}</td>
                <td className="px-5 py-4 whitespace-nowrap text-right">
                  <div className="inline-flex items-center gap-1.5">
                    <Link href={`/employer/lowongan/${job.id}/edit`} className="rounded-lg border border-line p-2 text-brand-primary hover:bg-brand-soft" title="Sunting"><Pencil className="h-3.5 w-3.5" /></Link>
                    {(job.status === "approved" || job.status === "expired") && (
                      <button disabled={busyId === job.id} onClick={() => action(job.id, { action: job.status === "approved" ? "close" : "reopen" })} className="rounded-lg border border-line px-2.5 py-1.5 font-semibold text-ink hover:bg-surface-soft">
                        {job.status === "approved" ? "Tutup" : "Ajukan Ulang"}
                      </button>
                    )}
                    {job.status === "draft" && (
                      <button disabled={busyId === job.id} onClick={() => setDeleteId(job.id)} className="rounded-lg border border-danger/30 p-2 text-danger hover:bg-[#FDECEE]" title="Hapus draf"><Trash2 className="h-3.5 w-3.5" /></button>
                    )}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <Modal open={deleteId !== null} onClose={() => setDeleteId(null)} title="Hapus Draf Lowongan" description="Tindakan ini tidak dapat dibatalkan.">
        <div className="flex justify-end gap-2">
          <button onClick={() => setDeleteId(null)} className="btn-outline">Batal</button>
          <button disabled={busyId !== null} onClick={() => deleteId && remove(deleteId)} className="rounded-xl bg-danger px-5 py-2.5 text-sm font-semibold text-white hover:brightness-95">Hapus</button>
        </div>
      </Modal>
    </div>
  );
}
