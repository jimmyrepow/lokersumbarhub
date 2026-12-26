import Link from "next/link";
import Image from "next/image";
import { ArrowLeft } from "lucide-react";
import { SiteShell } from "@/components/layout/site-shell";

export default function NotFound() {
  return (
    <SiteShell>
      <div className="container-main flex min-h-[60vh] max-w-xl flex-col items-center justify-center py-16 text-center">
        <Image
          src="/images/sumbarhub/puzzled-404-search-scene.webp"
          alt="Pencarian halaman yang membingungkan karena alamat tidak ditemukan"
          width={320}
          height={213}
          sizes="320px"
          className="h-auto w-64 object-contain"
        />
        <p className="mt-5 font-heading text-5xl font-extrabold text-brand-primary">404</p>
        <h1 className="mt-2 font-heading text-2xl font-bold text-brand-navy">Halaman tidak ditemukan</h1>
        <p className="mt-2 text-sm leading-relaxed text-ink-secondary">Halaman yang Anda cari mungkin telah dipindahkan, dihapus, atau tautannya tidak tepat.</p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <Link href="/" className="btn-primary"><ArrowLeft className="h-4 w-4" /> Kembali ke Beranda</Link>
          <Link href="/lowongan" className="btn-outline">Cari Lowongan</Link>
        </div>
      </div>
    </SiteShell>
  );
}
