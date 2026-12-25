"use client";
import { safeFetch } from "@/tugaskawan/lib/http/client";
import type { AdminLead } from "@/tugaskawan/types/admin";

const statusLabels: Record<AdminLead["status"], string> = {
  NEW: "Baru",
  CONTACTED: "Dihubungi",
  IN_PROGRESS: "Dikerjakan",
  DONE: "Selesai",
  CANCELLED: "Dibatalkan",
};

export function LeadsPanel({
  leads,
  onRefresh,
  onMessage,
}: {
  leads: AdminLead[];
  onRefresh: () => Promise<void>;
  onMessage: (msg: string, type: "ok" | "err") => void;
}) {
  async function updateStatus(id: string, status: string) {
    const response = await safeFetch("/api/tugaskawan/admin/leads", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, status }),
    });
    if (!response || !response.ok) {
      onMessage("Gagal mengubah status lead.", "err");
      return;
    }
    onMessage("Status lead diperbarui.", "ok");
    await onRefresh();
  }

  async function remove(id: string) {
    if (!window.confirm("Hapus lead ini?")) return;
    const response = await safeFetch("/api/tugaskawan/admin/leads", {
      method: "DELETE",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id }),
    });
    if (!response || !response.ok) {
      onMessage("Gagal menghapus lead.", "err");
      return;
    }
    onMessage("Lead dihapus.", "ok");
    await onRefresh();
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="font-display text-xl font-bold text-brand-navy">Permintaan Konsultasi ({leads.length})</h2>
        <button type="button" onClick={() => void onRefresh()} className="btn-outline !px-4 !py-2">
          Muat ulang
        </button>
      </div>
      {leads.length === 0 && <p className="card p-6 text-[14px] text-[#6a7687]">Belum ada permintaan masuk.</p>}
      <div className="grid gap-4 lg:grid-cols-2">
        {leads.map((lead) => (
          <article key={lead.id} className="card p-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-[12px] text-[#6a7687]">
                {new Date(lead.createdAt).toLocaleString("id-ID")} · {lead.source}
              </span>
              <span className="rounded-full bg-[#eaf7ec] px-3 py-1 text-[11px] font-semibold text-[#2a7a45]">
                {statusLabels[lead.status] || lead.status}
              </span>
            </div>
            <p className="mt-3 whitespace-pre-wrap text-[14px] leading-6 text-brand-navy">{lead.detail}</p>
            <div className="mt-4 flex flex-wrap items-center gap-2">
              <select
                className="input !w-auto !py-2 !text-[13px]"
                value={lead.status}
                onChange={(event) => void updateStatus(lead.id, event.target.value)}
              >
                {Object.entries(statusLabels).map(([value, label]) => (
                  <option key={value} value={value}>{label}</option>
                ))}
              </select>
              <button
                type="button"
                onClick={() => void remove(lead.id)}
                className="rounded-full border border-[#f0caca] px-4 py-2 text-[13px] font-semibold text-[#b33a2b] hover:bg-[#fff5f5]"
              >
                Hapus
              </button>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
