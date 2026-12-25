"use client";

import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { CheckCircle2, XCircle } from "lucide-react";
import { AuthShell } from "@/components/auth/auth-shell";

function VerifyContent() {
  const params = useSearchParams();
  const token = params.get("token");
  const [state, setState] = useState<"loading" | "success" | "error">("loading");
  const [message, setMessage] = useState("");

  useEffect(() => {
    if (!token) {
      setState("error");
      setMessage("Token verifikasi tidak ditemukan pada tautan.");
      return;
    }
    fetch(`/api/auth/verify-email?token=${encodeURIComponent(token)}`)
      .then((r) => r.json())
      .then((json) => {
        if (json.ok && json.data.verified) {
          setState("success");
          setMessage(json.data.message);
        } else {
          setState("error");
          setMessage(json.data?.message ?? "Token tidak valid.");
        }
      })
      .catch(() => {
        setState("error");
        setMessage("Gagal memverifikasi email. Coba lagi nanti.");
      });
  }, [token]);

  return (
    <AuthShell title="Verifikasi Email" subtitle="Konfirmasi alamat email untuk mengamankan akun LokerSumbarHub Anda.">
      {state === "loading" && <p className="text-sm text-ink-secondary">Memverifikasi token…</p>}
      {state === "success" && (
        <div className="rounded-xl border border-success/30 bg-[#E7F7F0] p-5 text-sm text-ink">
          <p className="flex items-center gap-2 font-bold text-success"><CheckCircle2 className="h-5 w-5" /> Email terverifikasi</p>
          <p className="mt-2">{message}</p>
          <Link href="/dashboard" className="btn-primary mt-4 w-full">Buka Dashboard</Link>
        </div>
      )}
      {state === "error" && (
        <div className="rounded-xl border border-danger/30 bg-[#FDECEE] p-5 text-sm text-ink">
          <p className="flex items-center gap-2 font-bold text-danger"><XCircle className="h-5 w-5" /> Verifikasi gagal</p>
          <p className="mt-2">{message}</p>
          <Link href="/login" className="btn-outline mt-4 w-full">Kembali ke Masuk</Link>
        </div>
      )}
    </AuthShell>
  );
}

export default function VerifyEmailPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-surface-soft" />}>
      <VerifyContent />
    </Suspense>
  );
}
