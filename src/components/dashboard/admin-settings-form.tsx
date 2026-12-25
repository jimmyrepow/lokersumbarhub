"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useToast } from "@/components/ui/toast";
import type { WebsiteSettings } from "@/lib/types";

export function AdminSettingsForm({ initial }: { initial: WebsiteSettings }) {
  const { toast } = useToast();
  const router = useRouter();
  const [form, setForm] = useState(initial);
  const [busy, setBusy] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    try {
      const res = await fetch("/api/admin/settings", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const json = await res.json();
      if (!json.ok) throw new Error(json.error);
      toast("Pengaturan website disimpan.");
      router.refresh();
    } catch (err) {
      toast(err instanceof Error ? err.message : "Gagal menyimpan pengaturan.", "error");
    } finally {
      setBusy(false);
    }
  }

  return (
    <form onSubmit={submit} className="space-y-6">
      <div className="card-base p-6">
        <h2 className="font-heading text-base font-bold text-brand-navy">Identitas & Kontak</h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          {[
            { key: "siteName", label: "Nama Situs" },
            { key: "tagline", label: "Tagline" },
            { key: "contactEmail", label: "Email Kontak" },
            { key: "contactPhone", label: "Telepon Kontak" },
            { key: "address", label: "Alamat Kantor" },
          ].map(({ key, label }) => (
            <div key={key}>
              <label className="label-base">{label}</label>
              <input value={form[key as keyof WebsiteSettings] as string} onChange={(e) => setForm({ ...form, [key]: e.target.value })} className="input-base" />
            </div>
          ))}
        </div>
      </div>
      <div className="card-base p-6">
        <h2 className="font-heading text-base font-bold text-brand-navy">Konten Beranda</h2>
        <div className="mt-4 grid gap-4">
          <div>
            <label className="label-base">Headline Hero</label>
            <input value={form.heroHeadline} onChange={(e) => setForm({ ...form, heroHeadline: e.target.value })} className="input-base" />
          </div>
          <div>
            <label className="label-base">Subteks Hero</label>
            <textarea rows={3} value={form.heroSubtext} onChange={(e) => setForm({ ...form, heroSubtext: e.target.value })} className="input-base resize-y" />
          </div>
          <div>
            <label className="label-base">Judul CTA Perusahaan</label>
            <input value={form.employerCtaTitle} onChange={(e) => setForm({ ...form, employerCtaTitle: e.target.value })} className="input-base" />
          </div>
        </div>
      </div>
      <div className="card-base p-6">
        <h2 className="font-heading text-base font-bold text-brand-navy">Mode Platform</h2>
        <div className="mt-4 space-y-3">
          <label className="flex items-center gap-3 text-sm text-ink">
            <input type="checkbox" checked={form.demoBanner} onChange={(e) => setForm({ ...form, demoBanner: e.target.checked })} className="h-4 w-4 accent-brand-primary" />
            Tampilkan banner data demo pada seluruh halaman
          </label>
          <label className="flex items-center gap-3 text-sm text-ink">
            <input type="checkbox" checked={form.maintenanceMode} onChange={(e) => setForm({ ...form, maintenanceMode: e.target.checked })} className="h-4 w-4 accent-brand-primary" />
            Mode perawatan (maintenance)
          </label>
        </div>
      </div>
      <div className="flex justify-end">
        <button type="submit" disabled={busy} className="btn-primary px-8">{busy ? "Menyimpan…" : "Simpan Pengaturan"}</button>
      </div>
    </form>
  );
}
