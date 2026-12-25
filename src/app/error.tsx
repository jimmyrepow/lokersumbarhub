"use client";

import Link from "next/link";
import { AlertTriangle, RotateCcw } from "lucide-react";
import { SiteThemeToggle } from "@/components/layout/site-theme-toggle";

export default function GlobalError({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <div className="sh-theme">
      <main className="relative flex min-h-screen items-center justify-center bg-surface-soft px-4">
        <div className="absolute right-4 top-4">
          <SiteThemeToggle />
        </div>
        <div className="card-base w-full max-w-md p-8 text-center">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[#FDECEE] text-danger">
            <AlertTriangle className="h-7 w-7" />
          </div>
          <h1 className="mt-5 font-heading text-2xl font-extrabold text-brand-navy">Terjadi kesalahan</h1>
          <p className="mt-2 text-sm leading-relaxed text-ink-secondary">
            Halaman gagal dimuat. Coba muat ulang, atau kembali ke beranda bila masalah berlanjut.
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-2">
            <button onClick={reset} className="btn-primary"><RotateCcw className="h-4 w-4" /> Coba Lagi</button>
            <Link href="/" className="btn-outline">Kembali ke Beranda</Link>
          </div>
        </div>
      </main>
    </div>
  );
}
