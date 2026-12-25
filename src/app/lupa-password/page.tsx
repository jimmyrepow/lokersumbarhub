"use client";

import { useState } from "react";
import Link from "next/link";
import { AuthShell } from "@/components/auth/auth-shell";
import { useToast } from "@/components/ui/toast";

export default function ForgotPasswordPage() {
  const { toast } = useToast();
  const [email, setEmail] = useState("");
  const [busy, setBusy] = useState(false);
  const [sent, setSent] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    try {
      const res = await fetch("/api/auth/forgot-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      const json = await res.json();
      if (!json.ok) throw new Error(json.error);
      toast(json.data.message, "info");
      setSent(true);
    } catch (err) {
      toast(err instanceof Error ? err.message : "Gagal memproses permintaan.", "error");
    } finally {
      setBusy(false);
    }
  }

  return (
    <AuthShell title="Lupa Kata Sandi" subtitle="Masukkan alamat email terdaftar untuk mendapatkan tautan atur ulang kata sandi.">
      {sent ? (
        <div className="rounded-xl border border-success/30 bg-[#E7F7F0] p-4 text-sm text-ink">
          <p className="font-semibold text-success">Permintaan berhasil diproses.</p>
          <p className="mt-2 text-xs">
            Jika email terdaftar, tautan atur ulang telah dikirim ke email Anda. Periksa kotak masuk atau folder spam.
          </p>
        </div>
      ) : (
        <form onSubmit={submit} className="space-y-4">
          <div>
            <label className="label-base">Alamat Email</label>
            <input required type="email" value={email} onChange={(e) => setEmail(e.target.value)} className="input-base" placeholder="nama@email.com" />
          </div>
          <button type="submit" disabled={busy} className="btn-primary w-full">{busy ? "Mengirim…" : "Kirim Tautan Atur Ulang"}</button>
        </form>
      )}
      <p className="mt-6 text-center text-sm text-ink-secondary">
        <Link href="/login" className="font-semibold text-brand-primary hover:underline">Kembali ke Masuk</Link>
      </p>
    </AuthShell>
  );
}
