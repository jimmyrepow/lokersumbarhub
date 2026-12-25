"use client";

import { Suspense, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Eye, EyeOff, Lock, Mail } from "lucide-react";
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

  function fillDemo(role: "seeker" | "employer" | "admin") {
    if (role === "admin") setForm({ email: "admin@demo.id", password: "Admin1234!" });
    else if (role === "employer") setForm({ email: "perusahaan@demo.id", password: "Demo1234!" });
    else setForm({ email: "pencari@demo.id", password: "Demo1234!" });
  }

  return (
    <AuthShell title="Masuk ke Akun Anda" subtitle="Kelola lamaran, lowongan tersimpan, atau proses rekrutmen Anda.">
      {error && <div className="mb-4 rounded-xl border border-danger/30 bg-[#FDECEE] p-3 text-sm text-danger">{error}</div>}
      <form onSubmit={submit} className="space-y-4">
        <div>
          <label className="label-base">Alamat Email</label>
          <div className="relative">
            <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-muted" />
            <input required type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} className="input-base pl-10" placeholder="nama@email.com" />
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

      <div className="mt-6 rounded-xl border border-brand-light bg-brand-pale p-4">
        <p className="text-xs font-bold text-brand-navy">Akun Demo untuk Pengujian</p>
        <p className="mt-1 text-[11px] text-ink-secondary">Klik untuk mengisi otomatis kredensial contoh:</p>
        <div className="mt-3 flex flex-wrap gap-2">
          <button type="button" onClick={() => fillDemo("seeker")} className="rounded-lg border border-line bg-white px-2.5 py-1.5 text-[11px] font-semibold text-brand-primary hover:border-brand-primary">Pencari Kerja</button>
          <button type="button" onClick={() => fillDemo("employer")} className="rounded-lg border border-line bg-white px-2.5 py-1.5 text-[11px] font-semibold text-brand-primary hover:border-brand-primary">Perusahaan</button>
          <button type="button" onClick={() => fillDemo("admin")} className="rounded-lg border border-line bg-white px-2.5 py-1.5 text-[11px] font-semibold text-brand-primary hover:border-brand-primary">Admin</button>
        </div>
      </div>

      <p className="mt-6 text-center text-sm text-ink-secondary">
        Belum punya akun? <Link href="/register" className="font-semibold text-brand-primary hover:underline">Daftar sekarang</Link>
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
