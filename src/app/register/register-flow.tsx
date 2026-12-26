"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Loader2, Send, ShieldCheck } from "lucide-react";
import { AuthShell } from "@/components/auth/auth-shell";
import { useToast } from "@/components/ui/toast";
import type { PublicRole } from "@/lib/loker-accounts";

type RoleOption = {
  code: string;
  name: string;
  description: string | null;
};

type OtpState = {
  otpId: string;
  telegramChatId: string;
  telegramUsername: string | null;
  expiresAt: string;
};

export default function RegisterFlow({ initialRoles }: { initialRoles: PublicRole[] }) {
  const router = useRouter();
  const params = useSearchParams();
  const { toast } = useToast();
  const [roles, setRoles] = useState<RoleOption[]>(initialRoles);
  const [rolesState, setRolesState] = useState<"loading" | "ready" | "error">(
    initialRoles.length ? "ready" : "error",
  );
  const preferredRole = params.get("type") === "employer" ? "employer" : initialRoles[0]?.code || "job_seeker";
  const [form, setForm] = useState({ fullName: "", phone: "", telegramId: "", roleCode: preferredRole, agree: false });
  const [otp, setOtp] = useState<OtpState | null>(null);
  const [code, setCode] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [cooldown, setCooldown] = useState(0);

  async function loadRoles() {
    setRolesState("loading");
    for (let attempt = 0; attempt < 3; attempt++) {
      try {
        const res = await fetch("/api/auth/roles", { cache: "no-store" });
        const json = await res.json();
        if (!res.ok || !json?.ok || !Array.isArray(json.data?.roles) || json.data.roles.length === 0) {
          throw new Error(json?.error || "Gagal memuat daftar peran.");
        }
        setRoles(json.data.roles);
        setForm((prev) => ({
          ...prev,
          roleCode: json.data.roles.some((r: RoleOption) => r.code === prev.roleCode) ? prev.roleCode : json.data.roles[0].code,
        }));
        setRolesState("ready");
        return;
      } catch {
        if (attempt < 2) await new Promise((resolve) => setTimeout(resolve, 300 * (attempt + 1)));
      }
    }
    setRolesState("error");
  }

  useEffect(() => {
    if (cooldown <= 0) return;
    const timer = setTimeout(() => setCooldown((v) => v - 1), 1000);
    return () => clearTimeout(timer);
  }, [cooldown]);

  async function requestOtp(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const json = await res.json();
      if (!json.ok) throw new Error(json.error || "Gagal mengirim kode OTP.");
      setOtp({
        otpId: json.data.otpId,
        telegramChatId: json.data.telegramChatId,
        telegramUsername: json.data.telegramUsername,
        expiresAt: json.data.expiresAt,
      });
      setCode("");
      setCooldown(60);
      toast("Kode OTP dikirim ke Telegram Anda.");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Gagal mengirim kode OTP.");
    } finally {
      setBusy(false);
    }
  }

  async function verifyOtp(e: React.FormEvent) {
    e.preventDefault();
    if (!otp) return;
    setBusy(true);
    setError("");
    try {
      const res = await fetch("/api/auth/register/verify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ otpId: otp.otpId, code }),
      });
      const json = await res.json();
      if (!json.ok) throw new Error(json.error || "Verifikasi OTP gagal.");
      toast(json.data?.message || "Pendaftaran berhasil.");
      router.push(json.data?.redirect || "/dashboard");
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Verifikasi OTP gagal.");
    } finally {
      setBusy(false);
    }
  }

  async function resendOtp() {
    if (!otp || cooldown > 0) return;
    setBusy(true);
    setError("");
    try {
      const res = await fetch("/api/auth/register/resend", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ otpId: otp.otpId }),
      });
      const json = await res.json();
      if (!json.ok) throw new Error(json.error || "Gagal mengirim ulang kode OTP.");
      setOtp({ ...otp, otpId: json.data.otpId, expiresAt: json.data.expiresAt });
      setCode("");
      setCooldown(60);
      toast("Kode OTP baru dikirim ke Telegram Anda.");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Gagal mengirim ulang kode OTP.");
    } finally {
      setBusy(false);
    }
  }

  if (otp) {
    return (
      <AuthShell title="Verifikasi OTP Telegram" subtitle="Masukkan 6 angka kode yang dikirim bot ke Telegram Anda untuk mengaktifkan akun.">
        {error && <div className="mb-4 rounded-xl border border-danger/30 bg-[#FDECEE] p-3 text-sm text-danger">{error}</div>}
        <div className="mb-5 rounded-xl border border-brand-light bg-brand-pale p-4 text-sm text-brand-navy">
          <p className="flex items-center gap-2 font-bold"><Send className="h-4 w-4" /> Kode dikirim ke Telegram</p>
          <p className="mt-1 text-ink-secondary">
            ID Telegram: <span className="font-semibold text-ink">{otp.telegramUsername ? `@${otp.telegramUsername}` : otp.telegramChatId}</span>
          </p>
          <p className="mt-1 text-xs text-ink-muted">Berlaku 5 menit. Periksa pesan dari bot SUMBARHUB di Telegram Anda.</p>
        </div>
        <form onSubmit={verifyOtp} className="space-y-4">
          <div>
            <label className="label-base">Kode OTP (6 angka)</label>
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
          </div>
          <button type="submit" disabled={busy || code.length !== 6} className="btn-primary w-full">
            {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
            {busy ? "Memverifikasi..." : "Verifikasi & Buat Akun"}
          </button>
        </form>
        <div className="mt-4 flex items-center justify-between gap-3 text-sm">
          <button type="button" onClick={() => { setOtp(null); setError(""); }} className="font-semibold text-ink-secondary hover:text-brand-primary">
            Ubah data
          </button>
          <button type="button" onClick={resendOtp} disabled={busy || cooldown > 0} className="font-semibold text-brand-primary disabled:opacity-50">
            {cooldown > 0 ? `Kirim ulang (${cooldown}d)` : "Kirim ulang kode"}
          </button>
        </div>
      </AuthShell>
    );
  }

  return (
    <AuthShell title="Daftar Akun SUMBARHUB" subtitle="Lengkapi profil pengguna. Kode verifikasi OTP akan dikirim ke Telegram Anda.">
      {error && <div className="mb-4 rounded-xl border border-danger/30 bg-[#FDECEE] p-3 text-sm text-danger">{error}</div>}
      <form onSubmit={requestOtp} className="space-y-4">
        <div>
          <p className="mb-3 text-xs font-bold uppercase tracking-wide text-brand-primary">Profil Pengguna</p>
        </div>
        <div>
          <label className="label-base">Nama <span className="text-danger">*</span></label>
          <input
            required
            type="text"
            autoComplete="name"
            value={form.fullName}
            onChange={(e) => setForm({ ...form, fullName: e.target.value })}
            className="input-base"
            placeholder="Nama lengkap"
          />
          <p className="mt-1 text-xs text-ink-muted">Isi nama lengkap sesuai identitas Anda.</p>
        </div>
        <div>
          <label className="label-base">No HP / Telepon <span className="text-danger">*</span></label>
          <input
            required
            type="tel"
            inputMode="tel"
            autoComplete="tel"
            value={form.phone}
            onChange={(e) => setForm({ ...form, phone: e.target.value })}
            className="input-base"
            placeholder="081234567890"
          />
          <p className="mt-1 text-xs leading-relaxed text-ink-muted">
            Gunakan nomor aktif yang dapat menerima WhatsApp dan dapat dihubungi saat Anda menjadi PIC atau leader (Team Maintenance).
          </p>
        </div>
        <div>
          <label className="label-base">ID Telegram <span className="text-danger">*</span></label>
          <input
            required
            type="text"
            value={form.telegramId}
            onChange={(e) => setForm({ ...form, telegramId: e.target.value })}
            className="input-base"
            placeholder="Contoh: 123456789"
          />
          <p className="mt-1 text-xs leading-relaxed text-ink-muted">
            Masukkan ID angka dari perintah <span className="font-semibold">/chatid</span> pada bot SUMBARHUB atau username Telegram. Kode OTP akan dikirim ke Telegram ini.
          </p>
        </div>
        <div>
          <label className="label-base">Daftar Sebagai <span className="text-danger">*</span></label>
          <select
            required
            disabled={rolesState !== "ready"}
            value={form.roleCode}
            onChange={(e) => setForm({ ...form, roleCode: e.target.value })}
            className="input-base disabled:opacity-60"
          >
            {rolesState === "loading" && <option value="">Memuat peran dari database...</option>}
            {roles.map((role) => (
              <option key={role.code} value={role.code}>{role.name}</option>
            ))}
          </select>
          {rolesState === "error" && (
            <div className="mt-2 flex items-center justify-between gap-2 text-xs text-danger">
              <span>Gagal memuat daftar peran dari database.</span>
              <button type="button" onClick={() => void loadRoles()} className="font-semibold underline">Coba lagi</button>
            </div>
          )}
          {roles.find((r) => r.code === form.roleCode)?.description && (
            <p className="mt-1 text-xs text-ink-muted">{roles.find((r) => r.code === form.roleCode)?.description}</p>
          )}
        </div>
        <label className="flex items-start gap-2.5 text-xs leading-relaxed text-ink-secondary">
          <input
            type="checkbox"
            required
            checked={form.agree}
            onChange={(e) => setForm({ ...form, agree: e.target.checked })}
            className="mt-0.5 h-4 w-4 rounded border-ink-muted accent-brand-primary"
          />
          <span>Saya menyetujui Syarat dan Ketentuan serta Kebijakan Privasi SUMBARHUB dan menyatakan data yang diisi benar.</span>
        </label>
        <button type="submit" disabled={busy || rolesState !== "ready"} className="btn-primary w-full">
          {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <ShieldCheck className="h-4 w-4" />}
          {busy ? "Mengirim OTP..." : "Kirim Kode OTP ke Telegram"}
        </button>
      </form>
      <p className="mt-6 text-center text-sm text-ink-secondary">
        Sudah punya akun? <Link href="/login" className="font-semibold text-brand-primary hover:underline">Masuk</Link>
      </p>
    </AuthShell>
  );
}
