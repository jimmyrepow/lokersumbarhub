import Link from "next/link";
import { Instagram, Mail, MapPin, Phone } from "lucide-react";
import { HubLogo } from "@/components/brand/hub-logo";
import { getDb } from "@/lib/db";

export function Footer() {
  const { settings } = getDb();
  return (
    <footer className="bg-brand-navy text-white">
      <div className="container-main grid gap-10 py-14 sm:grid-cols-2 lg:grid-cols-4">
        <div>
          <HubLogo light href="/" />
          <p className="mt-4 text-sm leading-relaxed text-brand-light/90">Satu platform, dua layanan.</p>
          <p className="mt-3 text-sm leading-relaxed text-brand-light/70">
            Satu platform untuk informasi karier (LokerSumbarHub) dan dukungan akademik serta layanan kreatif (TugasKawan) di Sumatera Barat.
          </p>
          <div className="mt-5 flex gap-2">
            {[
              { label: "Instagram LokerSumbarHub", href: "https://www.instagram.com/lokersumbarhub/" },
              { label: "Instagram TugasKawan", href: "https://www.instagram.com/tugaskawan.id/" },
            ].map(({ label, href }) => (
              <a
                key={label}
                href={href}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={label}
                className="flex h-11 w-11 items-center justify-center rounded-lg bg-white/10 text-brand-light transition-colors hover:bg-white/20 hover:text-white"
              >
                <Instagram className="h-4 w-4" />
              </a>
            ))}
          </div>
        </div>

        <div>
          <h3 className="font-heading text-base font-semibold text-white">Navigasi</h3>
          <ul className="mt-4 space-y-2.5 text-sm text-brand-light/80">
            <li><Link href="/" className="hover:text-white">Beranda SUMBARHUB</Link></li>
            <li><Link href="/loker" className="hover:text-white">LokerSumbarHub</Link></li>
            <li><Link href="/panduan" className="hover:text-white">Panduan Pengguna</Link></li>
            <li><Link href="/tugaskawan" className="hover:text-white">TugasKawan</Link></li>
            <li><Link href="/lowongan" className="hover:text-white">Cari Lowongan</Link></li>
            <li><Link href="/perusahaan" className="hover:text-white">Direktori Perusahaan</Link></li>
            <li><Link href="/artikel" className="hover:text-white">Artikel & Tips Karier</Link></li>
            <li><Link href="/cv-builder" className="hover:text-white">Buat CV Online (Gratis)</Link></li>
            <li><Link href="/tools" className="hover:text-white">Tools Karier Gratis</Link></li>
            <li><Link href="/tentang" className="hover:text-white">Tentang Kami</Link></li>
            <li><Link href="/lapor" className="hover:text-white">Lapor Lowongan Mencurigakan</Link></li>
          </ul>
        </div>

        <div>
          <h3 className="font-heading text-base font-semibold text-white">Untuk Pencari Kerja dan Perusahaan</h3>
          <ul className="mt-4 space-y-2.5 text-sm text-brand-light/80">
            <li><Link href="/register" className="hover:text-brand-orange">Daftar Pencari Kerja</Link></li>
            <li><Link href="/register?type=employer" className="hover:text-brand-orange">Daftarkan Perusahaan</Link></li>
            <li><Link href="/dashboard" className="hover:text-brand-orange">Dashboard Pencari Kerja</Link></li>
            <li><Link href="/employer" className="hover:text-brand-orange">Dashboard Perusahaan</Link></li>
            <li><Link href="/login" className="hover:text-brand-orange">Masuk</Link></li>
          </ul>
        </div>

        <div>
          <h3 className="font-heading text-base font-semibold text-white">Kontak dan Informasi</h3>
          <ul className="mt-4 space-y-3 text-sm text-brand-light/80">
            <li className="flex items-start gap-2.5"><MapPin className="mt-0.5 h-4 w-4 shrink-0 text-brand-orange" /> {settings.address}</li>
            <li className="flex items-center gap-2.5"><Mail className="h-4 w-4 shrink-0 text-brand-orange" /> {settings.contactEmail}</li>
            <li className="flex items-center gap-2.5"><Phone className="h-4 w-4 shrink-0 text-brand-orange" /> {settings.contactPhone}</li>
          </ul>
          <div className="mt-5 space-y-2 text-[13px] text-brand-light/70">
            <div><Link href="/informasi/kebijakan-privasi" className="hover:text-white">Kebijakan Privasi</Link></div>
            <div><Link href="/informasi/syarat-dan-ketentuan" className="hover:text-white">Syarat dan Ketentuan</Link></div>
            <div><Link href="/informasi/disclaimer" className="hover:text-white">Disclaimer</Link></div>
          </div>
        </div>
      </div>

      <div className="border-t border-white/10">
        <div className="container-main flex flex-col gap-3 py-5 text-sm text-brand-light/75 sm:flex-row sm:items-center sm:justify-between">
          <p>© {new Date().getFullYear()} SUMBARHUB · LokerSumbarHub &amp; TugasKawan. Seluruh hak cipta dilindungi.</p>
          <p>Jangan pernah membayar biaya pendaftaran atau rekrutmen kepada pihak yang tidak dapat diverifikasi.</p>
        </div>
      </div>
    </footer>
  );
}
