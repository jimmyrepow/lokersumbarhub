"use client";

import { Suspense, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Eye, EyeOff, Loader2, Lock, Send, UserRound } from "lucide-react";
import { AuthShell } from "@/components/auth/auth-shell";
import { useToast } from "@/components/ui/toast";
import { safeRedirect } from "@/lib/utils";

function LoginForm() {
  const router = useRouter();
  const params = useSearchParams();
  const { toast } = useToast();
  const [mode, setMode] = useState<"password" | "telegram">("password");
  const [form, setForm] = useState({ username: "", password: "" });
  const [telegramId, setTelegramId] = useState("");
  const [otpId, setOtpId] = useState<string | null>(null);
  const [code, setCode] = useState("");
  const [show, setShow] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const finish = (role: string, displayName: string, message?: string) => {
    toast(message || `Selamat datang kembali, ${displayName}.`);
    const redirect = safeRedirect(params.get("redirect"));
    router.push(redirect !== "/" ? redirect : role === "admin" ? "/admin" : role === "employer" ? "/employer" : "/dashboard");
    router.refresh();
  };

  async function submitPassword(e: React.FormEvent) {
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
      const displayName = json.data.user.fullName || json.data.user.username || json.data.user.email;
      finish(role, displayName);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Gagal masuk.");
    } finally {
      setBusy(false);
    }
  }

  async function requestTelegramOtp(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      const res = await fetch("/api/auth/login/telegram", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ telegramId }),
      });
      const json = await res.json();
      if (!json.ok) throw new Error(json.error);
      if (json.data.needsRegistration) {
        throw new Error("ID Telegram belum terdaftar. Silakan daftar terlebih dahulu.");
      }
      setOtpId(json.data.otpId);
      setCode("");
      toast("Kode OTP masuk dikirim ke Telegram Anda.");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Gagal mengirim kode OTP.");
    } finally {
      setBusy(false);
    }
  }

  async function verifyTelegramOtp(e: React.FormEvent) {
    e.preventDefault();
    if (!otpId) return;
    setBusy(true);
    setError("");
    try {
      const res = await fetch("/api/auth/login/telegram/verify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ otpId, code }),
      });
      const json = await res.json();
      if (!json.ok) throw new Error(json.error);
      const role = json.data.user.role;
      const displayName = json.data.user.fullName || json.data.user.username || json.data.user.email;
      finish(role, displayName, json.data.message);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Verifikasi OTP gagal.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <AuthShell title="Masuk ke Akun Anda" subtitle="Masuk dengan username & kata sandi, atau dengan kode OTP Telegram.">
      {error && <div className="mb-4 rounded-xl border border-danger/30 bg-[#FDECEE] p-3 text-sm text-danger">{error}</div>}
      <div className="mb-5 grid grid-cols-2 gap-2 rounded-xl bg-surface-soft p-1">
        <button type="button" onClick={() => { setMode("password"); setError(""); }} className={`rounded-lg px-3 py-2 text-xs font-bold transition ${mode === "password" ? "bg-brand-primary text-white" : "text-ink-secondary hover:text-ink"}`}>
          Username & Sandi
        </button>
        <button type="button" onClick={() => { setMode("telegram"); setError(""); }} className={`rounded-lg px-3 py-2 text-xs font-bold transition ${mode === "telegram" ? "bg-brand-primary text-white" : "text-ink-secondary hover:text-ink"}`}>
          OTP Telegram
        </button>
      </div>

      {mode === "password" ? (
        <form onSubmit={submitPassword} className="space-y-4">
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
          <button type="submit" disabled={busy} className="btn-primary w-full">{busy ? "Memproses..." : "Masuk"}</button>
        </form>
      ) : otpId ? (
        <form onSubmit={verifyTelegramOtp} className="space-y-4">
          <p className="text-sm text-ink-secondary">Masukkan 6 angka kode OTP yang dikirim ke Telegram Anda.</p>
          <input
            required
            autoFocus
            inputMode="numeric"
            pattern="[0-9]{6}"
            maxLength={6}
            value={code}
            onChange={(e) => setCode(e.target.value.replace(/\D/g, "").slice(0, 6))}
            placeholder="000000"
            className="input-base text-center text-xl font-bold tracking-[0.4em]"
          />
          <button type="submit" disabled={busy || code.length !== 6} className="btn-primary w-full">
            {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
            {busy ? "Memverifikasi..." : "Masuk"}
          </button>
          <button type="button" onClick={() => { setOtpId(null); setError(""); }} className="w-full text-sm font-semibold text-ink-secondary hover:text-brand-primary">
            Ubah ID Telegram
          </button>
        </form>
      ) : (
        <form onSubmit={requestTelegramOtp} className="space-y-4">
          <div>
            <label className="label-base">ID Telegram</label>
            <input
              required
              type="text"
              value={telegramId}
              onChange={(e) => setTelegramId(e.target.value)}
              className="input-base"
              placeholder="Contoh: 123456789"
            />
            <p className="mt-1 text-xs text-ink-muted">Gunakan ID angka dari /chatid atau @username Telegram yang sudah terdaftar.</p>
          </div>
          <button type="submit" disabled={busy} className="btn-primary w-full">
            {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
            {busy ? "Mengirim OTP..." : "Kirim Kode OTP ke Telegram"}
          </button>
        </form>
      )}

      <p className="mt-6 text-center text-sm text-ink-secondary">
        Belum punya akun? <Link href="/register" className="font-semibold text-brand-primary hover:underline">Daftar sekarang</Link>
      </p>
      <p className="mt-2 text-center text-xs text-ink-muted">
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
