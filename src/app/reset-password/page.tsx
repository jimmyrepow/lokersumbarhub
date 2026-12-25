"use client";

import { Suspense, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { AuthShell } from "@/components/auth/auth-shell";
import { useToast } from "@/components/ui/toast";

function ResetForm() {
  const params = useSearchParams();
  const { toast } = useToast();
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);
  const [error, setError] = useState("");
  const token = params.get("token") ?? "";

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      const res = await fetch("/api/auth/reset-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token, password, confirmPassword }),
      });
      const json = await res.json();
      if (!json.ok) throw new Error(json.error);
      setDone(true);
      toast(json.data.message);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Gagal mengubah kata sandi.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <AuthShell title="Atur Ulang Kata Sandi" subtitle="Buat kata sandi baru yang kuat untuk akun Anda.">
      {!token ? (
        <div className="rounded-xl border border-danger/30 bg-[#FDECEE] p-4 text-sm text-danger">
          Tautan atur ulang tidak valid. <Link href="/lupa-password" className="font-semibold underline">Minta tautan baru</Link>.
        </div>
      ) : done ? (
        <div className="rounded-xl border border-success/30 bg-[#E7F7F0] p-4 text-sm text-success">
          Kata sandi berhasil diperbarui. <Link href="/login" className="font-semibold underline">Masuk sekarang</Link>.
        </div>
      ) : (
        <>
          {error && <div className="mb-4 rounded-xl border border-danger/30 bg-[#FDECEE] p-3 text-sm text-danger">{error}</div>}
          <form onSubmit={submit} className="space-y-4">
            <div>
              <label className="label-base">Kata Sandi Baru</label>
              <input required type="password" minLength={8} value={password} onChange={(e) => setPassword(e.target.value)} className="input-base" placeholder="Minimal 8 karakter" />
            </div>
            <div>
              <label className="label-base">Konfirmasi Kata Sandi</label>
              <input required type="password" minLength={8} value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} className="input-base" placeholder="Ulangi kata sandi baru" />
            </div>
            <button type="submit" disabled={busy} className="btn-primary w-full">{busy ? "Menyimpan…" : "Simpan Kata Sandi Baru"}</button>
          </form>
        </>
      )}
    </AuthShell>
  );
}

export default function ResetPasswordPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-surface-soft" />}>
      <ResetForm />
    </Suspense>
  );
}
