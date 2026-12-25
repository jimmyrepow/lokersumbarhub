"use client";
import { useState } from "react";
import { site } from "@/tugaskawan/config/site";
import { readClientJson, safeFetch } from "@/tugaskawan/lib/http/client";
import type { AdminReviewRequest } from "@/tugaskawan/types/admin";

const emptyForm = {
  clientName: "",
  contact: "",
  channel: "whatsapp",
  message: "Halo! Boleh minta review singkat untuk layanan TugasKawan? Terima kasih 🙏",
};

export function ReviewsPanel({
  reviews,
  onRefresh,
  onMessage,
}: {
  reviews: AdminReviewRequest[];
  onRefresh: () => Promise<void>;
  onMessage: (msg: string, type: "ok" | "err") => void;
}) {
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    setSaving(true);
    try {
      const response = await safeFetch("/api/tugaskawan/admin/reviews", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await readClientJson<{ ok: boolean; error?: string }>(response);
      if (!response || !response.ok || !data?.ok) {
        onMessage(data?.error || "Gagal membuat permintaan review.", "err");
        return;
      }
      setForm(emptyForm);
      onMessage("Tautan review siap dibagikan.", "ok");
      await onRefresh();
    } finally {
      setSaving(false);
    }
  }

  async function update(id: string, status: string) {
    const response = await safeFetch("/api/tugaskawan/admin/reviews", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, status }),
    });
    if (!response || !response.ok) {
      onMessage("Gagal memperbarui permintaan review.", "err");
      return;
    }
    onMessage("Permintaan review diperbarui.", "ok");
    await onRefresh();
  }

  async function remove(id: string) {
    if (!window.confirm("Hapus permintaan review ini?")) return;
    const response = await safeFetch("/api/tugaskawan/admin/reviews", {
      method: "DELETE",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id }),
    });
    if (!response || !response.ok) {
      onMessage("Gagal menghapus permintaan review.", "err");
      return;
    }
    onMessage("Permintaan review dihapus.", "ok");
    await onRefresh();
  }

  return (
    <div className="space-y-6">
      <form onSubmit={submit} className="card space-y-4 p-6">
        <h2 className="font-display text-xl font-bold text-brand-navy">Buat Permintaan Review</h2>
        <div className="grid gap-4 sm:grid-cols-3">
          <div>
            <label className="label" htmlFor="review-name">Nama klien *</label>
            <input
              id="review-name"
              className="input"
              value={form.clientName}
              onChange={(event) => setForm({ ...form, clientName: event.target.value })}
              required
            />
          </div>
          <div>
            <label className="label" htmlFor="review-contact">Kontak *</label>
            <input
              id="review-contact"
              className="input"
              value={form.contact}
              onChange={(event) => setForm({ ...form, contact: event.target.value })}
              placeholder="08xxx / @username / chat id"
              required
            />
          </div>
          <div>
            <label className="label" htmlFor="review-channel">Kanal</label>
            <select
              id="review-channel"
              className="input"
              value={form.channel}
              onChange={(event) => setForm({ ...form, channel: event.target.value })}
            >
              <option value="whatsapp">WhatsApp</option>
              <option value="instagram">Instagram</option>
              <option value="telegram">Telegram</option>
              <option value="email">Email</option>
              <option value="lainnya">Lainnya</option>
            </select>
          </div>
        </div>
        <div>
          <label className="label" htmlFor="review-message">Pesan pembuka</label>
          <textarea
            id="review-message"
            className="input min-h-[80px]"
            value={form.message}
            onChange={(event) => setForm({ ...form, message: event.target.value })}
          />
        </div>
        <button type="submit" disabled={saving} className="btn-primary disabled:opacity-60">
          {saving ? "Menyimpan..." : "Buat Tautan Review"}
        </button>
      </form>

      <div className="space-y-4">
        <h3 className="font-display text-lg font-bold text-brand-navy">
          Daftar Permintaan ({reviews.length})
        </h3>
        {reviews.length === 0 && <p className="card p-6 text-[14px] text-[#6a7687]">Belum ada permintaan review.</p>}
        {reviews.map((review) => {
          const reviewUrl = `${site.siteUrl.replace(/\/$/, "")}/tugaskawan/review/${review.token}`;
          const shareText = `${review.message}\n\n${reviewUrl}`;
          const waHref =
            review.channel === "whatsapp" && /^[0-9]{8,15}$/.test(review.contact.replace(/\D/g, ""))
              ? `https://wa.me/${review.contact.replace(/\D/g, "")}?text=${encodeURIComponent(shareText)}`
              : null;
          const telegramHref = `https://t.me/share/url?url=${encodeURIComponent(reviewUrl)}&text=${encodeURIComponent(review.message)}`;

          return (
            <article key={review.id} className="card space-y-3 p-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="font-bold text-brand-navy">
                  {review.clientName} <span className="font-normal text-[#6a7687]">· {review.channel} · {review.contact}</span>
                </p>
                <span className="rounded-full bg-[#f7ebd2] px-3 py-1 text-[11px] font-semibold text-[#8a6a2a]">
                  {review.status}
                </span>
              </div>
              <p className="text-[13px] text-[#425168]">{review.message}</p>
              <div className="flex flex-wrap items-center gap-2 text-[13px]">
                <a href={reviewUrl} target="_blank" rel="noopener" className="font-semibold text-[#c45516] hover:underline">
                  Buka form review →
                </a>
                <button
                  type="button"
                  onClick={() => {
                    void navigator.clipboard.writeText(`${shareText}`).then(() => onMessage("Pesan & tautan disalin.", "ok"));
                  }}
                  className="rounded-full border border-[#d9cebb] px-3 py-1 font-semibold text-brand-navy hover:bg-[#fffaf0]"
                >
                  Salin pesan
                </button>
                {waHref && (
                  <a href={waHref} target="_blank" rel="noopener" className="font-semibold text-[#1f7a44] hover:underline">
                    Kirim via WA
                  </a>
                )}
                <a href={telegramHref} target="_blank" rel="noopener" className="font-semibold text-[#1f7a44] hover:underline">
                  Bagikan via Telegram
                </a>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                {review.status === "PENDING" && (
                  <button
                    type="button"
                    onClick={() => void update(review.id, "SENT")}
                    className="btn-outline !px-4 !py-2 !text-[13px]"
                  >
                    Tandai terkirim
                  </button>
                )}
                {review.status !== "REPLIED" && review.status !== "CANCELLED" && (
                  <button
                    type="button"
                    onClick={() => void update(review.id, "CANCELLED")}
                    className="rounded-full border border-[#d9cebb] px-4 py-2 text-[13px] font-semibold text-[#6a7687]"
                  >
                    Tutup
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => void remove(review.id)}
                  className="rounded-full border border-[#f0caca] px-4 py-2 text-[13px] font-semibold text-[#b33a2b] hover:bg-[#fff5f5]"
                >
                  Hapus
                </button>
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}
