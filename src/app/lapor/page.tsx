import type { Metadata } from "next";
import Image from "next/image";
import { SiteShell } from "@/components/layout/site-shell";
import { ReportForm } from "@/components/forms/report-form";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  path: "/lapor",
  title: "Lapor Lowongan Mencurigakan",
  description: "Laporkan lowongan mencurigakan atau penipuan rekrutmen di Sumatera Barat agar LokerSumbarHub tetap aman.",
});

export default function LaporPage() {
  return (
    <SiteShell>
      <div className="border-b border-line bg-brand-pale py-10">
        <div className="container-main grid items-center gap-6 sm:grid-cols-[1fr_auto]">
          <div className="max-w-3xl">
          <span className="text-xs font-bold uppercase tracking-wider text-brand-orange">Keamanan & Moderasi</span>
          <h1 className="mt-2 font-heading text-3xl font-extrabold text-brand-navy sm:text-4xl">Lapor Lowongan Mencurigakan</h1>
          <p className="mt-2 text-sm text-ink-secondary">Bantu kami menjaga LokerSumbarHub tetap aman bagi seluruh pencari kerja di Sumatera Barat.</p>
          </div>
          <Image
            src="/images/sumbarhub/secure-reporting-alert-illustration.webp"
            alt="Pengguna melaporkan lowongan mencurigakan agar ditinjau"
            width={300}
            height={200}
            sizes="(max-width: 640px) 220px, 300px"
            className="mx-auto h-auto w-56 object-contain sm:w-64"
          />
        </div>
      </div>
      <div className="container-main max-w-3xl py-10">
        <ReportForm />
      </div>
    </SiteShell>
  );
}
