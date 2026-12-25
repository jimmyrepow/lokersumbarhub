"use client";

import { Suspense, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Briefcase, UserRound } from "lucide-react";
import { AuthShell } from "@/components/auth/auth-shell";
import { useToast } from "@/components/ui/toast";
import { cn } from "@/lib/utils";

function RegisterForm() {
  const router = useRouter();
  const params = useSearchParams();
  const { toast } = useToast();
  const [accountType, setAccountType] = useState<"job_seeker" | "employer">(
    params.get("type") === "employer" ? "employer" : "job_seeker"
  );
  const [form, setForm] = useState({
    fullName: "",
    companyName: "",
    email: "",
    phone: "",
    picName: "",
    password: "",
    confirmPassword: "",
    agree: false,
  });
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [verificationUrl, setVerificationUrl] = useState<string | null>(null);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError("");
    setFieldErrors({});
    try {
      const payload = accountType === "job_seeker"
        ? { accountType, fullName: form.fullName, email: form.email, phone: form.phone, password: form.password, confirmPassword: form.confirmPassword, agree: form.agree }
        : { accountType, companyName: form.companyName, email: form.email, phone: form.phone, picName: form.picName, password: form.password, confirmPassword: form.confirmPassword, agree: form.agree };
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const json = await res.json();
      if (!json.ok) {
        setError(json.error);
        setFieldErrors(json.fieldErrors ?? {});
        return;
      }
      toast("Pendaftaran berhasil. Selamat datang di LokerSumbarHub!");
      if (json.data.verificationUrl) setVerificationUrl(json.data.verificationUrl);
      router.push(accountType === "employer" ? "/employer/profil" : "/dashboard");
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Gagal mendaftar.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <AuthShell
      title="Buat Akun LokerSumbarHub"
      subtitle="Pilih jenis akun sesuai kebutuhan Anda untuk mulai menjelajahi platform."
    >
      <div className="grid grid-cols-2 gap-2.5">
        {[
          { value: "job_seeker" as const, label: "Pencari Kerja", Icon: UserRound },
          { value: "employer" as const, label: "Perusahaan / HRD", Icon: Briefcase },
        ].map(({ value, label, Icon }) => (
          <button
            key={value}
            type="button"
            onClick={() => { setAccountType(value); setError(""); setFieldErrors({}); }}
            className={cn(
              "flex flex-col items-center gap-2 rounded-xl border p-3.5 text-xs font-semibold transition",
              accountType === value ? "border-brand-primary bg-brand-soft text-brand-primary" : "border-line bg-white text-ink-secondary hover:border-brand-primary/50"
            )}
          >
            <Icon className="h-5 w-5" /> {label}
          </button>
        ))}
      </div>

      {verificationUrl && (
        <div className="mt-4 rounded-xl border border-success/30 bg-[#E7F7F0] p-3 text-xs text-success">
          Verifikasi email Anda dengan <Link href={verificationUrl} className="font-bold underline">klik di sini</Link>.
        </div>
      )}
      {error && <div className="mt-4 rounded-xl border border-danger/30 bg-[#FDECEE] p-3 text-sm text-danger">{error}</div>}

      <form onSubmit={submit} className="mt-5 space-y-4">
        {accountType === "job_seeker" ? (
          <div>
            <label className="label-base">Nama Lengkap</label>
            <input required value={form.fullName} onChange={(e) => setForm({ ...form, fullName: e.target.value })} className="input-base" placeholder="Nama lengkap sesuai identitas" />
            {fieldErrors.fullName && <p className="mt-1 text-xs text-danger">{fieldErrors.fullName}</p>}
          </div>
        ) : (
          <>
            <div>
              <label className="label-base">Nama Perusahaan</label>
              <input required value={form.companyName} onChange={(e) => setForm({ ...form, companyName: e.target.value })} className="input-base" placeholder="Nama resmi perusahaan" />
              {fieldErrors.companyName && <p className="mt-1 text-xs text-danger">{fieldErrors.companyName}</p>}
            </div>
            <div>
              <label className="label-base">Nama Penanggung Jawab</label>
              <input required value={form.picName} onChange={(e) => setForm({ ...form, picName: e.target.value })} className="input-base" placeholder="Nama HRD / penanggung jawab" />
              {fieldErrors.picName && <p className="mt-1 text-xs text-danger">{fieldErrors.picName}</p>}
            </div>
          </>
        )}
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="label-base">{accountType === "employer" ? "Email Perusahaan" : "Email"}</label>
            <input required type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} className="input-base" placeholder="nama@email.com" />
            {fieldErrors.email && <p className="mt-1 text-xs text-danger">{fieldErrors.email}</p>}
          </div>
          <div>
            <label className="label-base">Nomor Telepon</label>
            <input required value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} className="input-base" placeholder="08xxxxxxxxxx" />
            {fieldErrors.phone && <p className="mt-1 text-xs text-danger">{fieldErrors.phone}</p>}
          </div>
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="label-base">Kata Sandi</label>
            <input required type="password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} className="input-base" placeholder="Minimal 8 karakter" />
            {fieldErrors.password && <p className="mt-1 text-xs text-danger">{fieldErrors.password}</p>}
          </div>
          <div>
            <label className="label-base">Konfirmasi Kata Sandi</label>
            <input required type="password" value={form.confirmPassword} onChange={(e) => setForm({ ...form, confirmPassword: e.target.value })} className="input-base" placeholder="Ulangi kata sandi" />
            {fieldErrors.confirmPassword && <p className="mt-1 text-xs text-danger">{fieldErrors.confirmPassword}</p>}
          </div>
        </div>
        <label className="flex items-start gap-2.5 text-xs leading-relaxed text-ink-secondary">
          <input required type="checkbox" checked={form.agree} onChange={(e) => setForm({ ...form, agree: e.target.checked })} className="mt-0.5 h-4 w-4 rounded" />
          <span>
            Saya menyetujui <Link href="/informasi/syarat-dan-ketentuan" className="font-semibold text-brand-primary hover:underline">Syarat dan Ketentuan</Link> serta <Link href="/informasi/kebijakan-privasi" className="font-semibold text-brand-primary hover:underline">Kebijakan Privasi</Link> LokerSumbarHub.
          </span>
        </label>
        {fieldErrors.agree && <p className="text-xs text-danger">{fieldErrors.agree}</p>}
        <button type="submit" disabled={busy} className="btn-orange w-full">{busy ? "Mendaftarkan…" : "Daftar Sekarang"}</button>
      </form>

      <p className="mt-6 text-center text-sm text-ink-secondary">
        Sudah punya akun? <Link href="/login" className="font-semibold text-brand-primary hover:underline">Masuk</Link>
      </p>
    </AuthShell>
  );
}

export default function RegisterPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-surface-soft" />}>
      <RegisterForm />
    </Suspense>
  );
}
