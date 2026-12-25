import type { Metadata } from "next";
import Link from "next/link";
import { CvBuilder } from "@/components/dashboard/cv-builder";
import { SiteThemeToggle } from "@/components/layout/site-theme-toggle";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  path: "/cv-builder",
  title: "CV Builder Online Gratis",
  description: "Buat CV online gratis: pilih template, isi data, lihat pratinjau langsung, lalu cetak atau simpan sebagai PDF. Tanpa wajib login.",
});

export default function PublicCvBuilderPage() {
  return (
    <div className="sh-theme">
      <main id="konten-utama" className="container-main py-8 sm:py-10">
        <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
          <div>
            <h1 className="font-heading text-2xl font-extrabold text-brand-navy sm:text-3xl">Buat CV online</h1>
            <p className="mt-2 max-w-2xl text-sm text-ink-secondary">
              Pilih tampilan Anda. Isi data, pilih template, dan lihat hasilnya langsung. Gratis dan tanpa wajib login.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <SiteThemeToggle />
            <Link href="/lowongan" className="btn-outline px-4 py-2 text-xs">Temukan lowongan kerja →</Link>
          </div>
        </div>
        <CvBuilder profile={null} />
      </main>
    </div>
  );
}
