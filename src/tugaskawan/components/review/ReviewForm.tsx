"use client";
import { useState } from "react";
import { FormStatusMessage } from "@/tugaskawan/components/consultation/FormStatusMessage";
import { readClientJson } from "@/tugaskawan/lib/http/client";
import type { FormStatus } from "@/tugaskawan/types/consultation";

export function ReviewForm({
  token,
  clientName,
  message,
}: {
  token: string;
  clientName: string;
  message: string;
}) {
  const [form, setForm] = useState({ clientName, rating: 5, content: "", photoUrl: null as string | null });
  const [loading, setLoading] = useState(false);
  const [done, setDone] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [status, setStatus] = useState<FormStatus | null>(null);

  async function uploadPhoto(file: File) {
    setUploading(true);
    setStatus(null);
    try {
      const body = new FormData();
      body.append("token", token);
      body.append("file", file);
      const response = await fetch("/api/tugaskawan/review/upload", { method: "POST", body });
      const data = await readClientJson<{ ok: boolean; url?: string; error?: string }>(response);
      if (!response.ok || !data?.url) {
        setStatus({ type: "err", msg: data?.error || "Gagal mengunggah foto." });
        return;
      }
      setForm((current) => ({ ...current, photoUrl: data.url || null }));
    } catch {
      setStatus({ type: "err", msg: "Gagal mengunggah foto." });
    } finally {
      setUploading(false);
    }
  }

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    setLoading(true);
    setStatus(null);
    try {
      const response = await fetch(`/api/tugaskawan/review/${encodeURIComponent(token)}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await readClientJson<{ ok: boolean; error?: string }>(response);
      if (!response.ok || !data?.ok) {
        setStatus({ type: "err", msg: data?.error || "Gagal mengirim review." });
        return;
      }
      setDone(true);
    } catch {
      setStatus({ type: "err", msg: "Tidak dapat terhubung. Coba lagi." });
    } finally {
      setLoading(false);
    }
  }

  if (done) {
    return (
      <div className="card p-6 sm:p-8">
        <h1 className="font-display text-2xl font-bold text-brand-navy">Terima kasih!</h1>
        <p className="mt-3 text-[15px] leading-7 text-[#425168]">
          Review Anda sudah kami terima dan akan tampil di website TugasKawan. Terima kasih sudah
          meluangkan waktu.
        </p>
      </div>
    );
  }

  return (
    <form onSubmit={submit} className="card space-y-4 p-6 sm:p-8">
      <div>
        <p className="section-label">Review klien</p>
        <h1 className="mt-2 font-display text-2xl font-bold text-brand-navy">Ceritakan pengalaman Anda</h1>
        <p className="mt-2 whitespace-pre-wrap text-[14px] leading-6 text-[#556277]">{message}</p>
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="label" htmlFor="review-client">Nama *</label>
          <input
            id="review-client"
            className="input"
            value={form.clientName}
            onChange={(event) => setForm({ ...form, clientName: event.target.value })}
            required
          />
        </div>
        <div>
          <label className="label" htmlFor="review-rating">Rating</label>
          <select
            id="review-rating"
            className="input"
            value={form.rating}
            onChange={(event) => setForm({ ...form, rating: Number(event.target.value) })}
          >
            {[5, 4, 3, 2, 1].map((value) => (
              <option key={value} value={value}>{value} bintang</option>
            ))}
          </select>
        </div>
      </div>
      <div>
        <label className="label" htmlFor="review-content">Review *</label>
        <textarea
          id="review-content"
          className="input min-h-[130px]"
          value={form.content}
          onChange={(event) => setForm({ ...form, content: event.target.value })}
          placeholder="Bagaimana hasil pekerjaan dan proses komunikasinya?"
          minLength={10}
          required
        />
      </div>
      <div>
        <label className="label">Foto (opsional, maks 2 MB)</label>
        <input
          type="file"
          accept="image/jpeg,image/png,image/webp"
          disabled={uploading}
          onChange={(event) => {
            const file = event.target.files?.[0];
            if (file) void uploadPhoto(file);
            event.target.value = "";
          }}
          className="text-[13px] text-[#425168] file:mr-3 file:rounded-full file:border-0 file:bg-[#F27A35] file:px-4 file:py-2 file:text-[13px] file:font-bold file:text-[#142746]"
        />
        {uploading && <p className="mt-1 text-[12px] text-[#6a7687]">Mengunggah foto...</p>}
      </div>
      {status && <FormStatusMessage status={status} />}
      <button type="submit" disabled={loading || uploading} className="btn-primary w-full justify-center disabled:opacity-60">
        {loading ? "Mengirim..." : "Kirim Review"} <span aria-hidden>→</span>
      </button>
    </form>
  );
}
