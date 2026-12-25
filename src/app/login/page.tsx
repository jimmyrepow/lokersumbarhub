"use client";

import { Suspense, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Eye, EyeOff, Lock, UserRound } from "lucide-react";
import { AuthShell } from "@/components/auth/auth-shell";
import { useToast } from "@/components/ui/toast";
import { safeRedirect } from "@/lib/utils";

function LoginForm() {
  const router = useRouter();
  const params = useSearchParams();
  const { toast } = useToast();
  const [form, setForm] = useState({ username: "", password: "" });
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
      const displayName = json.data.user.username || json.data.user.email;
      toast(`Selamat datang kembali, ${displayName}.`);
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
    <AuthShell title="Masuk ke Akun Anda" subtitle="Masukkan username dan kata sandi akun Anda.">
      {error && <div className="mb-4 rounded-xl border border-danger/30 bg-[#FDECEE] p-3 text-sm text-danger">{error}</div>}
      <form onSubmit={submit} className="space-y-4">
        <div>
          <label className="label-base">Username</label>
          <div className="relative">
            <UserRound className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-muted" />
            <input required type="text" autoComplete="username" value={form.username} onChange={(e) => setForm({ ...form, username: e.target.value })} className="input-base pl-10" placeholder="Masukkan username" />
          </div>
        </div>
        <div>
          <label className="label-base">Kata Sandi</label>
          <div className="relative">
            <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-muted" />
            <input required type={show ? "text" : "password"} autoComplete="current-password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} className="input-base pl-10 pr-10" placeholder="Masukkan kata sandi" />
            <button type="button" onClick={() => setShow(!show)} className="absolute right-3 top-1/2 -translate-y-1/2 text-ink-muted hover:text-ink" aria-label="Tampilkan kata sandi">
              {show ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </button>
          </div>
        </div>
        <button type="submit" disabled={busy} className="btn-primary w-full">{busy ? "Memproses…" : "Masuk"}</button>
      </form>

      <p className="mt-6 text-center text-sm text-ink-secondary">
        Lupa kata sandi? Hubungi administrator untuk mengatur ulang.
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
