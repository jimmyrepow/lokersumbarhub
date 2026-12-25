"use client";

import { useState } from "react";
import { KeyRound } from "lucide-react";
import { useToast } from "@/components/ui/toast";

export function SettingsForm({ email, role }: { email: string; role: string }) {
  const { toast } = useToast();
  const [form, setForm] = useState({ currentPassword: "", newPassword: "", confirmPassword: "" });
  const [busy, setBusy] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    try {
      const res = await fetch("/api/auth/password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const json = await res.json();
      if (!json.ok) throw new Error(json.error);
      setForm({ currentPassword: "", newPassword: "", confirmPassword: "" });
      toast("Kata sandi berhasil diperbarui.");
    } catch (err) {
      toast(err instanceof Error ? err.message : "Gagal memperbarui kata sandi.", "error");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="space-y-6">
      <div className="card-base p-6">
        <h2 className="font-heading text-base font-bold text-brand-navy">Informasi Akun</h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <div>
            <label className="label-base">Email</label>
            <input value={email} disabled className="input-base" />
          </div>
          <div>
            <label className="label-base">Jenis Akun</label>
            <input value={role === "job_seeker" ? "Pencari Kerja" : role === "employer" ? "Perusahaan" : "Administrator"} disabled className="input-base" />
          </div>
        </div>
      </div>

      <form onSubmit={submit} className="card-base p-6">
        <div className="flex items-center gap-2">
          <KeyRound className="h-5 w-5 text-brand-primary" />
          <h2 className="font-heading text-base font-bold text-brand-navy">Ubah Kata Sandi</h2>
        </div>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <label className="label-base">Kata Sandi Saat Ini</label>
            <input type="password" required value={form.currentPassword} onChange={(e) => setForm({ ...form, currentPassword: e.target.value })} className="input-base" />
          </div>
          <div>
            <label className="label-base">Kata Sandi Baru</label>
            <input type="password" required minLength={8} value={form.newPassword} onChange={(e) => setForm({ ...form, newPassword: e.target.value })} className="input-base" placeholder="Minimal 8 karakter" />
          </div>
          <div>
            <label className="label-base">Konfirmasi Kata Sandi Baru</label>
            <input type="password" required value={form.confirmPassword} onChange={(e) => setForm({ ...form, confirmPassword: e.target.value })} className="input-base" />
          </div>
        </div>
        <div className="mt-5 flex justify-end">
          <button type="submit" disabled={busy} className="btn-primary px-7">{busy ? "Menyimpan…" : "Perbarui Kata Sandi"}</button>
        </div>
      </form>
    </div>
  );
}
