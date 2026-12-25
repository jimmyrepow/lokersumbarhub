"use client";
import { useState } from "react";
import { ImageUploadField } from "@/tugaskawan/components/admin/ImageUploadField";
import { readClientJson, safeFetch } from "@/tugaskawan/lib/http/client";
import type { AdminTestimonial } from "@/tugaskawan/types/admin";

const emptyForm = {
  clientName: "",
  role: "",
  content: "",
  rating: 5,
  photoUrl: null as string | null,
  published: true,
};

export function TestimonialsPanel({
  testimonials,
  onRefresh,
  onMessage,
}: {
  testimonials: AdminTestimonial[];
  onRefresh: () => Promise<void>;
  onMessage: (msg: string, type: "ok" | "err") => void;
}) {
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    setSaving(true);
    try {
      const response = await safeFetch("/api/tugaskawan/admin/testimonials", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await readClientJson<{ ok: boolean; error?: string }>(response);
      if (!response || !response.ok || !data?.ok) {
        onMessage(data?.error || "Gagal menyimpan testimoni.", "err");
        return;
      }
      setForm(emptyForm);
      onMessage("Testimoni ditambahkan.", "ok");
      await onRefresh();
    } finally {
      setSaving(false);
    }
  }

  async function togglePublished(item: AdminTestimonial) {
    const response = await safeFetch("/api/tugaskawan/admin/testimonials", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: item.id, published: !item.published }),
    });
    if (!response || !response.ok) {
      onMessage("Gagal mengubah status tayang.", "err");
      return;
    }
    await onRefresh();
  }

  async function remove(id: string) {
    if (!window.confirm("Hapus testimoni ini?")) return;
    const response = await safeFetch("/api/tugaskawan/admin/testimonials", {
      method: "DELETE",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id }),
    });
    if (!response || !response.ok) {
      onMessage("Gagal menghapus testimoni.", "err");
      return;
    }
    onMessage("Testimoni dihapus.", "ok");
    await onRefresh();
  }

  return (
    <div className="space-y-6">
      <form onSubmit={submit} className="card space-y-4 p-6">
        <h2 className="font-display text-xl font-bold text-brand-navy">Tambah Testimoni</h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="label" htmlFor="testi-name">Nama klien *</label>
            <input
              id="testi-name"
              className="input"
              value={form.clientName}
              onChange={(event) => setForm({ ...form, clientName: event.target.value })}
              placeholder="Nama klien"
              required
            />
          </div>
          <div>
            <label className="label" htmlFor="testi-role">Peran / usaha (opsional)</label>
            <input
              id="testi-role"
              className="input"
              value={form.role}
              onChange={(event) => setForm({ ...form, role: event.target.value })}
              placeholder="Pemilik Kafe Senja"
            />
          </div>
        </div>
        <div>
          <label className="label" htmlFor="testi-content">Isi testimoni *</label>
          <textarea
            id="testi-content"
            className="input min-h-[100px]"
            value={form.content}
            onChange={(event) => setForm({ ...form, content: event.target.value })}
            placeholder="Ceritakan pengalaman klien..."
            required
          />
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="label" htmlFor="testi-rating">Rating</label>
            <select
              id="testi-rating"
              className="input"
              value={form.rating}
              onChange={(event) => setForm({ ...form, rating: Number(event.target.value) })}
            >
              {[5, 4, 3, 2, 1].map((value) => (
                <option key={value} value={value}>{value} bintang</option>
              ))}
            </select>
          </div>
          <label className="flex items-end gap-2 pb-3 text-[14px] text-brand-navy">
            <input
              type="checkbox"
              checked={form.published}
              onChange={(event) => setForm({ ...form, published: event.target.checked })}
            />
            Tampilkan di website
          </label>
        </div>
        <ImageUploadField
          label="Foto klien / bukti testimoni (opsional, maks 2 MB)"
          folder="testimonials"
          value={form.photoUrl}
          onChange={(url) => setForm({ ...form, photoUrl: url })}
        />
        <button type="submit" disabled={saving} className="btn-primary disabled:opacity-60">
          {saving ? "Menyimpan..." : "Simpan Testimoni"}
        </button>
      </form>

      <div className="space-y-4">
        <h3 className="font-display text-lg font-bold text-brand-navy">
          Daftar Testimoni ({testimonials.length})
        </h3>
        {testimonials.length === 0 && <p className="card p-6 text-[14px] text-[#6a7687]">Belum ada testimoni.</p>}
        {testimonials.map((item) => (
          <article key={item.id} className="card flex flex-col gap-4 p-5 sm:flex-row sm:items-start sm:justify-between">
            <div className="space-y-2">
              <div className="flex flex-wrap items-center gap-2">
                <p className="font-bold text-brand-navy">{item.clientName}</p>
                <span className="text-[12px] text-[#c45516]">{"★".repeat(item.rating)}</span>
                <span className="rounded-full bg-[#f7ebd2] px-2 py-0.5 text-[11px] text-[#8a6a2a]">
                  {item.published ? "Tayang" : "Disembunyikan"} · {item.source}
                </span>
              </div>
              {item.role && <p className="text-[12px] text-[#6a7687]">{item.role}</p>}
              <p className="whitespace-pre-wrap text-[14px] leading-6 text-[#425168]">{item.content}</p>
              {item.photoUrl && (
                <p className="text-[12px] text-[#6a7687]">Foto: {item.photoUrl}</p>
              )}
            </div>
            <div className="flex flex-none gap-2">
              <button
                type="button"
                onClick={() => void togglePublished(item)}
                className="btn-outline !px-4 !py-2 !text-[13px]"
              >
                {item.published ? "Sembunyikan" : "Tayangkan"}
              </button>
              <button
                type="button"
                onClick={() => void remove(item.id)}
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
