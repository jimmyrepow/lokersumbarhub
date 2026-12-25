"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Eye } from "lucide-react";
import { Modal } from "@/components/ui/modal";
import { useToast } from "@/components/ui/toast";
import type { Application, Company, Job, JobSeekerProfile } from "@/lib/types";
import { APPLICATION_STATUS_LABELS } from "@/lib/constants";
import { formatShortDate } from "@/lib/utils";

type CandidateRow = {
  application: Application;
  profile: JobSeekerProfile | null;
  job?: Job;
  company?: Company;
};

const STATUSES = ["terkirim", "ditinjau", "dalam_seleksi", "wawancara", "diterima", "ditolak"] as const;

export function CandidateList({ rows, editable = true }: { rows: CandidateRow[]; editable?: boolean }) {
  const { toast } = useToast();
  const router = useRouter();
  const [detail, setDetail] = useState<CandidateRow | null>(null);
  const [note, setNote] = useState("");
  const [busy, setBusy] = useState<string | null>(null);

  async function update(id: string, status: string, employerNote?: string) {
    setBusy(id);
    try {
      const res = await fetch("/api/applications", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, status, ...(employerNote !== undefined ? { employerNote } : {}) }),
      });
      const json = await res.json();
      if (!json.ok) throw new Error(json.error);
      toast("Status lamaran diperbarui dan notifikasi dikirim ke pencari kerja.");
      router.refresh();
    } catch (err) {
      toast(err instanceof Error ? err.message : "Gagal memperbarui status.", "error");
    } finally {
      setBusy(null);
    }
  }

  return (
    <div className="card-base overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full text-left text-xs">
          <thead className="bg-surface-soft text-[11px] font-bold uppercase tracking-wider text-ink-secondary">
            <tr>
              <th className="px-5 py-3.5">Kandidat</th>
              <th className="px-5 py-3.5">Lowongan</th>
              <th className="px-5 py-3.5">Tanggal</th>
              <th className="px-5 py-3.5">Status</th>
              <th className="px-5 py-3.5 text-right">Aksi</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {rows.map((row) => (
              <tr key={row.application.id} className="hover:bg-surface-soft/50">
                <td className="px-5 py-4">
                  <p className="font-bold text-brand-navy">{row.profile?.fullName ?? "Pencari Kerja"}</p>
                  <p className="mt-0.5 text-ink-secondary">{[row.profile?.city, row.profile?.headline].filter(Boolean).join(" · ") || "-"}
                  </p>
                </td>
                <td className="px-5 py-4">
                  <p className="font-semibold text-ink">{row.job?.title ?? "Lowongan"}</p>
                  {row.company && <p className="mt-0.5 text-ink-secondary">{row.company.name}</p>}
                </td>
                <td className="px-5 py-4 whitespace-nowrap text-ink-secondary">{formatShortDate(row.application.createdAt)}</td>
                <td className="px-5 py-4">
                  {editable ? (
                    <select
                      value={row.application.status}
                      disabled={busy === row.application.id}
                      onChange={(e) => update(row.application.id, e.target.value)}
                      className="rounded-lg border border-line bg-white px-2.5 py-1.5 text-xs font-semibold text-brand-navy focus:border-brand-primary focus:outline-none"
                    >
                      {STATUSES.map((s) => <option key={s} value={s}>{APPLICATION_STATUS_LABELS[s]}</option>)}
                    </select>
                  ) : (
                    <span className="font-semibold text-brand-navy">{APPLICATION_STATUS_LABELS[row.application.status]}</span>
                  )}
                </td>
                <td className="px-5 py-4 text-right">
                  <button
                    onClick={() => { setDetail(row); setNote(row.application.employerNote ?? ""); }}
                    className="inline-flex items-center gap-1 rounded-lg border border-line px-2.5 py-1.5 font-semibold text-brand-primary hover:bg-brand-soft"
                  >
                    <Eye className="h-3.5 w-3.5" /> Detail
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <Modal open={detail !== null} onClose={() => setDetail(null)} title="Detail Lamaran" className="sm:max-w-2xl">
        {detail && (
          <div className="space-y-4 text-xs">
            <div className="rounded-xl bg-surface-soft p-4">
              <p className="font-heading text-base font-bold text-brand-navy">{detail.profile?.fullName ?? "Pencari Kerja"}</p>
              <p className="mt-1 text-ink-secondary">
                {[detail.profile?.headline, detail.profile?.city, detail.profile?.phone].filter(Boolean).join(" · ") || "Kontak tidak tersedia"}
              </p>
              {detail.profile?.summary && <p className="mt-2 leading-relaxed text-ink-secondary">{detail.profile.summary}</p>}
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <p className="font-bold text-brand-navy">Lowongan</p>
                <p className="mt-0.5 text-ink-secondary">{detail.job?.title ?? "-"}</p>
              </div>
              <div>
                <p className="font-bold text-brand-navy">CV</p>
                <p className="mt-0.5 text-ink-secondary">{detail.application.resumeName ?? "Tidak ada berkas"}</p>
              </div>
            </div>
            {detail.application.coverLetter && (
              <div>
                <p className="font-bold text-brand-navy">Surat Lamaran</p>
                <p className="mt-1 whitespace-pre-line rounded-xl bg-surface-soft p-3 leading-relaxed text-ink-secondary">{detail.application.coverLetter}</p>
              </div>
            )}
            {detail.profile?.skills.length ? (
              <div>
                <p className="font-bold text-brand-navy">Keterampilan</p>
                <p className="mt-1 text-ink-secondary">{detail.profile.skills.join(", ")}</p>
              </div>
            ) : null}
            {editable && (
              <div>
                <label className="label-base">Catatan untuk Kandidat (opsional)</label>
                <textarea rows={3} value={note} onChange={(e) => setNote(e.target.value)} className="input-base resize-y py-2" placeholder="Contoh: Jadwal wawancara pada Jumat pukul 10.00 WIB" />
                <div className="mt-3 flex justify-end gap-2">
                  <button onClick={() => setDetail(null)} className="btn-outline">Tutup</button>
                  <button
                    disabled={busy !== null}
                    onClick={() => detail && update(detail.application.id, detail.application.status, note)}
                    className="btn-primary"
                  >
                    Simpan Catatan
                  </button>
                </div>
              </div>
            )}
          </div>
        )}
      </Modal>
    </div>
  );
}
