"use client";

import { Suspense, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Eye, EyeOff, Lock, UserRound } from "lucide-react";
import { AuthShell } from "@/components/auth/auth-shell";
import { useToast } from "@/components/ui/toast";
import { safeRedirect } from "@/lib/utils";

function LoginForm() {
  const router = useRouter();
  const params = useSearchParams();
  const { toast } = useToast();
  const [form, setForm] = useState({ email: "", password: "" });
  const [show, setShow] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const json = await res.json();
      if (!json.ok) throw new Error(json.error);
      const role = json.data.user.role;
      toast(`Selamat datang kembali, ${json.data.user.email}.`);
      const redirect = safeRedirect(params.get("redirect"));
      router.push(redirect !== "/" ? redirect : role === "admin" ? "/admin" : role === "employer" ? "/employer" : "/dashboard");
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Gagal masuk.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <AuthShell title="Masuk ke Akun Anda" subtitle="Kelola lamaran, lowongan tersimpan, atau proses rekrutmen Anda.">
      {error && <div className="mb-4 rounded-xl border border-danger/30 bg-[#FDECEE] p-3 text-sm text-danger">{error}</div>}
      <form onSubmit={submit} className="space-y-4">
        <div>
          <label className="label-base">Username / Email</label>
          <div className="relative">
            <UserRound className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-muted" />
            <input required type="text" autoComplete="username" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} className="input-base pl-10" placeholder="admin" />
          </div>
        </div>
        <div>
          <div className="flex items-center justify-between">
            <label className="label-base">Kata Sandi</label>
            <Link href="/lupa-password" className="mb-1.5 text-xs font-semibold text-brand-primary hover:underline">Lupa kata sandi?</Link>
          </div>
          <div className="relative">
            <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-muted" />
            <input required type={show ? "text" : "password"} value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} className="input-base pl-10 pr-10" placeholder="Masukkan kata sandi" />
            <button type="button" onClick={() => setShow(!show)} className="absolute right-3 top-1/2 -translate-y-1/2 text-ink-muted hover:text-ink" aria-label="Tampilkan kata sandi">
              {show ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </button>
          </div>
        </div>
        <button type="submit" disabled={busy} className="btn-primary w-full">{busy ? "Memproses…" : "Masuk"}</button>
      </form>

      <p className="mt-6 text-center text-sm text-ink-secondary">
        Pendaftaran akun baru sedang ditutup. Hubungi administrator untuk akses.
      </p>
    </AuthShell>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-surface-soft" />}>
      <LoginForm />
    </Suspense>
  );
}
