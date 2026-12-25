"use client";
import { useState } from "react";
import { ImageUploadField } from "@/tugaskawan/components/admin/ImageUploadField";
import { readClientJson, safeFetch } from "@/tugaskawan/lib/http/client";
import type { AdminPortfolioItem } from "@/tugaskawan/types/admin";

const categories = [
  { value: "web", label: "Website" },
  { value: "data", label: "Data" },
  { value: "akademik", label: "Akademik" },
  { value: "desain", label: "Desain" },
  { value: "multimedia", label: "Multimedia" },
];

const emptyForm = {
  id: "" as string | null,
  title: "",
  category: "web",
  description: "",
  points: "",
  image: null as string | null,
  featured: false,
  active: true,
};

export function PortfolioPanel({
  items,
  onRefresh,
  onMessage,
}: {
  items: AdminPortfolioItem[];
  onRefresh: () => Promise<void>;
  onMessage: (msg: string, type: "ok" | "err") => void;
}) {
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    setSaving(true);
    try {
      const payload = { ...form, points: form.points.split("\n").map((p) => p.trim()).filter(Boolean) };
      const response = await safeFetch("/api/tugaskawan/admin/portfolio", {
        method: form.id ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await readClientJson<{ ok: boolean; error?: string }>(response);
      if (!response || !response.ok || !data?.ok) {
        onMessage(data?.error || "Gagal menyimpan portfolio.", "err");
        return;
      }
      setForm(emptyForm);
      onMessage(form.id ? "Portfolio diperbarui." : "Portfolio ditambahkan.", "ok");
      await onRefresh();
    } finally {
      setSaving(false);
    }
  }

  async function toggle(item: AdminPortfolioItem, key: "active" | "featured") {
    const response = await safeFetch("/api/tugaskawan/admin/portfolio", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...item, [key]: !item[key] }),
    });
    if (!response || !response.ok) {
      onMessage("Gagal memperbarui portfolio.", "err");
      return;
    }
    await onRefresh();
  }

  async function remove(id: string) {
    if (!window.confirm("Hapus item portfolio ini?")) return;
    const response = await safeFetch("/api/tugaskawan/admin/portfolio", {
      method: "DELETE",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id }),
    });
    if (!response || !response.ok) {
      onMessage("Gagal menghapus portfolio.", "err");
      return;
    }
    onMessage("Portfolio dihapus.", "ok");
    await onRefresh();
  }

  return (
    <div className="space-y-6">
      <form onSubmit={submit} className="card space-y-4 p-6">
        <h2 className="font-display text-xl font-bold text-brand-navy">
          {form.id ? "Edit Portfolio" : "Tambah Portfolio"}
        </h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="label" htmlFor="pf-title">Judul *</label>
            <input
              id="pf-title"
              className="input"
              value={form.title}
              onChange={(event) => setForm({ ...form, title: event.target.value })}
              required
            />
          </div>
          <div>
            <label className="label" htmlFor="pf-category">Kategori</label>
            <select
              id="pf-category"
              className="input"
              value={form.category}
              onChange={(event) => setForm({ ...form, category: event.target.value })}
            >
              {categories.map((category) => (
                <option key={category.value} value={category.value}>{category.label}</option>
              ))}
            </select>
          </div>
        </div>
        <div>
          <label className="label" htmlFor="pf-desc">Deskripsi *</label>
          <textarea
            id="pf-desc"
            className="input min-h-[90px]"
            value={form.description}
            onChange={(event) => setForm({ ...form, description: event.target.value })}
            required
          />
        </div>
        <div>
          <label className="label" htmlFor="pf-points">Poin (satu per baris)</label>
          <textarea
            id="pf-points"
            className="input min-h-[80px]"
            value={form.points}
            onChange={(event) => setForm({ ...form, points: event.target.value })}
            placeholder={"Desain responsif\nBagian galeri"}
          />
        </div>
        <ImageUploadField
          label="Gambar project (opsional, maks 2 MB)"
          folder="portfolio"
          value={form.image}
          onChange={(url) => setForm({ ...form, image: url })}
        />
        <div className="flex flex-wrap gap-6 text-[14px] text-brand-navy">
          <label className="flex items-center gap-2">
            <input
              type="checkbox"
              checked={form.active}
              onChange={(event) => setForm({ ...form, active: event.target.checked })}
            />
            Tayang di website
          </label>
          <label className="flex items-center gap-2">
            <input
              type="checkbox"
              checked={form.featured}
              onChange={(event) => setForm({ ...form, featured: event.target.checked })}
            />
            Tandai unggulan
          </label>
        </div>
        <div className="flex gap-2">
          <button type="submit" disabled={saving} className="btn-primary disabled:opacity-60">
            {saving ? "Menyimpan..." : form.id ? "Simpan Perubahan" : "Simpan Portfolio"}
          </button>
          {form.id && (
            <button type="button" onClick={() => setForm(emptyForm)} className="btn-outline">
              Batal
            </button>
          )}
        </div>
      </form>

      <div className="space-y-4">
        <h3 className="font-display text-lg font-bold text-brand-navy">Daftar Portfolio ({items.length})</h3>
        {items.length === 0 && <p className="card p-6 text-[14px] text-[#6a7687]">Belum ada item di database.</p>}
        {items.map((item) => (
          <article key={item.id} className="card flex flex-col gap-3 p-5 sm:flex-row sm:items-center sm:justify-between">
            <div className="space-y-1">
              <p className="font-bold text-brand-navy">{item.title}</p>
              <p className="text-[12px] text-[#6a7687]">
                {item.slug} · {item.category} · {item.active ? "Tayang" : "Disembunyikan"}
                {item.featured ? " · Unggulan" : ""}
              </p>
              <p className="text-[13px] text-[#425168]">{item.description}</p>
            </div>
            <div className="flex flex-none flex-wrap gap-2">
              <button
                type="button"
                onClick={() =>
                  setForm({
                    id: item.id,
                    title: item.title,
                    category: item.category,
                    description: item.description,
                    points: item.points.join("\n"),
                    image: item.image,
                    featured: item.featured,
                    active: item.active,
                  })
                }
                className="btn-outline !px-4 !py-2 !text-[13px]"
              >
                Edit
              </button>
              <button
                type="button"
                onClick={() => void toggle(item, "active")}
                className="btn-outline !px-4 !py-2 !text-[13px]"
              >
                {item.active ? "Sembunyikan" : "Tayangkan"}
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
