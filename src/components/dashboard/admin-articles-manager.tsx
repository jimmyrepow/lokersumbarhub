"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Pencil, Plus, Trash2 } from "lucide-react";
import { Modal } from "@/components/ui/modal";
import { useToast } from "@/components/ui/toast";
import type { Article, ArticleCategory } from "@/lib/types";
import { formatShortDate } from "@/lib/utils";

const empty = {
  id: "",
  title: "",
  excerpt: "",
  content: "",
  categoryId: "",
  author: "Tim Redaksi LokerSumbarHub",
  status: "draft" as Article["status"],
  readMinutes: 4,
};

export function AdminArticlesManager({ articles, categories }: { articles: Article[]; categories: ArticleCategory[] }) {
  const { toast } = useToast();
  const router = useRouter();
  const [form, setForm] = useState(empty);
  const [open, setOpen] = useState(false);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  function startEdit(a?: Article) {
    setForm(a ? {
      id: a.id,
      title: a.title,
      excerpt: a.excerpt,
      content: a.content,
      categoryId: a.categoryId,
      author: a.author,
      status: a.status,
      readMinutes: a.readMinutes,
    } : { ...empty, categoryId: categories[0]?.id ?? "" });
    setOpen(true);
  }

  async function save(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    try {
      const res = await fetch("/api/admin/articles", {
        method: form.id ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const json = await res.json();
      if (!json.ok) throw new Error(json.error || Object.values(json.fieldErrors ?? {}).join(", "));
      toast(form.id ? "Artikel diperbarui." : "Artikel dibuat.");
      setOpen(false);
      router.refresh();
    } catch (err) {
      toast(err instanceof Error ? err.message : "Gagal menyimpan artikel.", "error");
    } finally {
      setBusy(false);
    }
  }

  async function remove() {
    if (!deleteId) return;
    setBusy(true);
    try {
      const res = await fetch(`/api/admin/articles?id=${encodeURIComponent(deleteId)}`, { method: "DELETE" });
      const json = await res.json();
      if (!json.ok) throw new Error(json.error);
      toast("Artikel dihapus.");
      setDeleteId(null);
      router.refresh();
    } catch (err) {
      toast(err instanceof Error ? err.message : "Gagal menghapus artikel.", "error");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="space-y-4">
      <div className="flex justify-end">
        <button onClick={() => startEdit()} className="btn-primary"><Plus className="h-4 w-4" /> Tulis Artikel</button>
      </div>
      <div className="card-base overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-surface-soft text-[11px] font-bold uppercase tracking-wider text-ink-secondary">
              <tr><th className="px-5 py-3.5">Judul</th><th className="px-5 py-3.5">Kategori</th><th className="px-5 py-3.5">Status</th><th className="px-5 py-3.5">Tanggal</th><th className="px-5 py-3.5 text-right">Aksi</th></tr>
            </thead>
            <tbody className="divide-y divide-line">
              {articles.map((a) => (
                <tr key={a.id} className="hover:bg-surface-soft/50">
                  <td className="px-5 py-4 font-bold text-brand-navy">{a.title}</td>
                  <td className="px-5 py-4 text-ink-secondary">{categories.find((c) => c.id === a.categoryId)?.name ?? "-"}</td>
                  <td className="px-5 py-4 capitalize text-ink-secondary">{a.status}</td>
                  <td className="px-5 py-4 whitespace-nowrap text-ink-secondary">{a.publishedAt ? formatShortDate(a.publishedAt) : "-"}</td>
                  <td className="px-5 py-4 text-right">
                    <div className="inline-flex gap-1.5">
                      <button onClick={() => startEdit(a)} className="rounded-lg border border-line p-2 text-brand-primary hover:bg-brand-soft" title="Sunting"><Pencil className="h-3.5 w-3.5" /></button>
                      <button onClick={() => setDeleteId(a.id)} className="rounded-lg border border-danger/30 p-2 text-danger hover:bg-danger/10" title="Hapus"><Trash2 className="h-3.5 w-3.5" /></button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <Modal open={open} onClose={() => setOpen(false)} title={form.id ? "Sunting Artikel" : "Tulis Artikel Baru"} className="sm:max-w-2xl">
        <form onSubmit={save} className="space-y-4">
          <div>
            <label className="label-base">Judul</label>
            <input required value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} className="input-base py-2.5" />
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className="label-base">Kategori</label>
              <select value={form.categoryId} onChange={(e) => setForm({ ...form, categoryId: e.target.value })} className="input-base py-2.5">
                {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
              </select>
            </div>
            <div>
              <label className="label-base">Status</label>
              <select value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value as Article["status"] })} className="input-base py-2.5">
                <option value="draft">Draf</option>
                <option value="published">Terbitkan</option>
                <option value="scheduled">Terjadwal</option>
              </select>
            </div>
          </div>
          <div>
            <label className="label-base">Ringkasan Singkat</label>
            <textarea required rows={2} value={form.excerpt} onChange={(e) => setForm({ ...form, excerpt: e.target.value })} className="input-base resize-y py-2.5" />
          </div>
          <div>
            <label className="label-base">Isi Artikel (paragraf dipisah baris kosong)</label>
            <textarea required rows={8} value={form.content} onChange={(e) => setForm({ ...form, content: e.target.value })} className="input-base resize-y py-2.5" />
          </div>
          <div className="flex justify-end gap-2">
            <button type="button" onClick={() => setOpen(false)} className="btn-outline">Batal</button>
            <button type="submit" disabled={busy} className="btn-primary">{busy ? "Menyimpan…" : "Simpan Artikel"}</button>
          </div>
        </form>
      </Modal>

      <Modal open={deleteId !== null} onClose={() => setDeleteId(null)} title="Hapus Artikel">
        <p className="text-xs text-ink-secondary">Artikel yang dihapus tidak dapat dikembalikan.</p>
        <div className="mt-4 flex justify-end gap-2">
          <button onClick={() => setDeleteId(null)} className="btn-outline">Batal</button>
          <button disabled={busy} onClick={remove} className="rounded-xl bg-danger px-5 py-2.5 text-sm font-semibold text-white">Hapus</button>
        </div>
      </Modal>
    </div>
  );
}
