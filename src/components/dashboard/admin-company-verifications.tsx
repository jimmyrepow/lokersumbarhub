"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Modal } from "@/components/ui/modal";
import { useToast } from "@/components/ui/toast";
import type { Company, CompanyVerification } from "@/lib/types";
import { formatShortDate } from "@/lib/utils";

type Row = { company: Company; verification?: CompanyVerification };

export function AdminCompanyVerifications({ rows }: { rows: Row[] }) {
  const { toast } = useToast();
  const router = useRouter();
  const [target, setTarget] = useState<{ row: Row; action: string } | null>(null);
  const [note, setNote] = useState("");
  const [busy, setBusy] = useState(false);

  async function apply() {
    if (!target) return;
    setBusy(true);
    try {
      const res = await fetch("/api/admin/companies", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ companyId: target.row.company.id, action: target.action, note }),
      });
      const json = await res.json();
      if (!json.ok) throw new Error(json.error);
      toast(json.data.message);
      setTarget(null);
      setNote("");
      router.refresh();
    } catch (err) {
      toast(err instanceof Error ? err.message : "Gagal memperbarui perusahaan.", "error");
    } finally {
      setBusy(false);
    }
  }

  const statusText: Record<string, string> = {
    verified: "Terverifikasi",
    pending: "Menunggu Verifikasi",
    rejected: "Verifikasi Ditolak",
    unverified: "Belum Mengajukan",
  };

  return (
    <div className="card-base overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full text-left text-xs">
          <thead className="bg-surface-soft text-[11px] font-bold uppercase tracking-wider text-ink-secondary">
            <tr><th className="px-5 py-3.5">Perusahaan</th><th className="px-5 py-3.5">Izin Usaha / NPWP</th><th className="px-5 py-3.5">Status</th><th className="px-5 py-3.5 text-right">Tindakan</th></tr>
          </thead>
          <tbody className="divide-y divide-line">
            {rows.map((row) => (
              <tr key={row.company.id} className="hover:bg-surface-soft/50">
                <td className="px-5 py-4">
                  <p className="font-bold text-brand-navy">{row.company.name}</p>
                  <p className="mt-0.5 text-ink-secondary">{row.company.location} · {row.company.industry}</p>
                  {row.company.verificationNote && <p className="mt-1 text-[11px] text-[#B45309]">Catatan: {row.company.verificationNote}</p>}
                </td>
                <td className="px-5 py-4 text-ink-secondary">
                  {row.verification ? (
                    <>
                      <p>NIB: {row.verification.businessLicense}</p>
                      {row.verification.npwp && <p>NPWP: {row.verification.npwp}</p>}
                      <p className="mt-0.5 text-[11px] text-ink-muted">{formatShortDate(row.verification.createdAt)}</p>
                    </>
                  ) : "Belum ada pengajuan"}
                </td>
                <td className="px-5 py-4 whitespace-nowrap">
                  <span className={`inline-flex rounded-lg px-2.5 py-1 text-[11px] font-semibold ${row.company.verified ? "bg-[#E7F7F0] text-success" : row.company.verificationStatus === "pending" ? "bg-[#FEF3C7] text-[#B45309]" : "bg-surface-soft text-ink-secondary"}`}>
                    {statusText[row.company.verificationStatus] ?? row.company.verificationStatus}
                  </span>
                  {row.company.status === "suspended" && <span className="ml-1 inline-flex rounded-lg bg-[#FDECEE] px-2 py-1 text-[11px] font-semibold text-danger">Ditangguhkan</span>}
                </td>
                <td className="px-5 py-4 whitespace-nowrap text-right">
                  <div className="inline-flex flex-wrap justify-end gap-1.5">
                    {!row.company.verified && <button onClick={() => { setTarget({ row, action: "verify" }); setNote(""); }} className="rounded-lg bg-success/10 px-2.5 py-1.5 font-semibold text-success hover:bg-success/20">Verifikasi</button>}
                    {row.company.verificationStatus === "pending" && <button onClick={() => { setTarget({ row, action: "request_documents" }); setNote(""); }} className="rounded-lg border border-line px-2.5 py-1.5 font-semibold text-ink hover:bg-surface-soft">Minta Dokumen</button>}
                    <button onClick={() => { setTarget({ row, action: row.company.status === "suspended" ? "activate" : "suspend" }); setNote(""); }} className="rounded-lg border border-danger/30 px-2.5 py-1.5 font-semibold text-danger hover:bg-danger/10">
                      {row.company.status === "suspended" ? "Aktifkan" : "Tangguhkan"}
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <Modal open={target !== null} onClose={() => setTarget(null)} title="Konfirmasi Tindakan Perusahaan" description={target?.row.company.name}>
        <div className="space-y-4">
          <label className="label-base">Catatan untuk Perusahaan (opsional)</label>
          <textarea rows={3} value={note} onChange={(e) => setNote(e.target.value)} className="input-base resize-y py-2" />
          <div className="flex justify-end gap-2">
            <button onClick={() => setTarget(null)} className="btn-outline">Batal</button>
            <button disabled={busy} onClick={apply} className="btn-primary">{busy ? "Memproses…" : "Konfirmasi"}</button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
