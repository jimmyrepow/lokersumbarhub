import Link from "next/link";
import { ArrowLeft, CheckCircle2, ShieldCheck } from "lucide-react";
import { Logo } from "@/components/brand/logo";
import { RumahGadangIllustration } from "@/components/illustrations/rumah-gadang";
import { SiteThemeToggle } from "@/components/layout/site-theme-toggle";

export function AuthShell({ title, subtitle, children }: { title: string; subtitle: string; children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col bg-surface-soft">
      <div className="container-main flex h-20 items-center justify-between gap-3">
        <Logo />
        <div className="flex items-center gap-3">
          <SiteThemeToggle />
          <Link href="/" aria-label="Kembali ke Beranda" className="inline-flex items-center gap-1.5 text-xs font-semibold text-ink-secondary hover:text-brand-primary">
            <ArrowLeft className="h-4 w-4" /> <span className="hidden sm:inline">Kembali ke Beranda</span>
          </Link>
        </div>
      </div>
      <div className="container-main grid flex-1 items-center gap-10 py-8 lg:grid-cols-[1fr_1fr] lg:py-12">
        <div className="mx-auto w-full max-w-md">
          <div className="card-base p-6 sm:p-8">
            <h1 className="font-heading text-2xl font-extrabold text-brand-navy">{title}</h1>
            <p className="mt-2 text-sm leading-relaxed text-ink-secondary">{subtitle}</p>
            <div className="mt-7">{children}</div>
          </div>
          <div className="mt-4 flex items-center justify-center gap-2 text-xs text-ink-secondary">
            <ShieldCheck className="h-4 w-4 text-success" /> Data Anda dilindungi dengan sesi aman
          </div>
        </div>
        <div className="hidden rounded-2xl bg-gradient-to-br from-brand-pale to-white p-8 lg:block">
          <RumahGadangIllustration />
          <div className="mt-4 space-y-2.5 text-sm text-ink-secondary">
            <p className="flex items-center gap-2 font-semibold text-brand-navy"><CheckCircle2 className="h-4 w-4 text-brand-orange" /> Temukan peluang kerja di seluruh Sumatera Barat</p>
            <p className="flex items-center gap-2 font-semibold text-brand-navy"><CheckCircle2 className="h-4 w-4 text-brand-orange" /> Kelola CV, lamaran, dan notifikasi dalam satu tempat</p>
            <p className="flex items-center gap-2 font-semibold text-brand-navy"><CheckCircle2 className="h-4 w-4 text-brand-orange" /> Lowongan melalui moderasi dan perlindungan anti-penipuan</p>
          </div>
        </div>
      </div>
    </div>
  );
}
