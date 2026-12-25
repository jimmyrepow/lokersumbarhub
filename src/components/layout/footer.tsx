import Link from "next/link";
import { Facebook, Instagram, Linkedin, Mail, MapPin, Phone, Youtube } from "lucide-react";
import { HubLogo } from "@/components/brand/hub-logo";
import { getDb } from "@/lib/db";

export function Footer() {
  const { settings } = getDb();
  return (
    <footer className="bg-brand-navy text-white">
      <div className="container-main grid gap-10 py-14 sm:grid-cols-2 lg:grid-cols-4">
        <div>
          <HubLogo light href="/" />
          <p className="mt-4 text-sm leading-relaxed text-brand-light/90">One Hub. Two Solutions.</p>
          <p className="mt-3 text-sm leading-relaxed text-brand-light/70">
            Satu platform untuk informasi karier (LokerSumbarHub) dan dukungan akademik serta layanan kreatif (TugasKawan) di Sumatera Barat.
          </p>
          <div className="mt-5 flex gap-2">
            {[
              { Icon: Instagram, label: "Instagram", href: "https://instagram.com" },
              { Icon: Facebook, label: "Facebook", href: "https://facebook.com" },
              { Icon: Linkedin, label: "LinkedIn", href: "https://linkedin.com" },
              { Icon: Youtube, label: "YouTube", href: "https://youtube.com" },
            ].map(({ Icon, label, href }) => (
              <a
                key={label}
                href={href}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={label}
                className="flex h-9 w-9 items-center justify-center rounded-lg bg-white/10 text-brand-light transition hover:bg-brand-orange hover:text-white"
              >
                <Icon className="h-4 w-4" />
              </a>
            ))}
          </div>
        </div>

        <div>
          <h3 className="font-heading text-sm font-bold uppercase tracking-wider text-white">Navigasi</h3>
          <ul className="mt-4 space-y-2.5 text-sm text-brand-light/80">
            <li><Link href="/" className="hover:text-brand-orange">Beranda SUMBARHUB</Link></li>
            <li><Link href="/loker" className="hover:text-brand-orange">LokerSumbarHub</Link></li>
            <li><Link href="/tugaskawan" className="hover:text-brand-orange">TugasKawan</Link></li>
            <li><Link href="/lowongan" className="hover:text-brand-orange">Cari Lowongan</Link></li>
            <li><Link href="/perusahaan" className="hover:text-brand-orange">Direktori Perusahaan</Link></li>
            <li><Link href="/artikel" className="hover:text-brand-orange">Artikel & Tips Karier</Link></li>
            <li><Link href="/cv-builder" className="hover:text-brand-orange">Buat CV Online (Gratis)</Link></li>
            <li><Link href="/tentang" className="hover:text-brand-orange">Tentang Kami</Link></li>
            <li><Link href="/lapor" className="hover:text-brand-orange">Lapor Lowongan Mencurigakan</Link></li>
          </ul>
        </div>

        <div>
          <h3 className="font-heading text-sm font-bold uppercase tracking-wider text-white">Untuk Pencari & Perusahaan</h3>
          <ul className="mt-4 space-y-2.5 text-sm text-brand-light/80">
            <li><Link href="/register" className="hover:text-brand-orange">Daftar Pencari Kerja</Link></li>
            <li><Link href="/register?type=employer" className="hover:text-brand-orange">Daftarkan Perusahaan</Link></li>
            <li><Link href="/dashboard" className="hover:text-brand-orange">Dashboard Pencari Kerja</Link></li>
            <li><Link href="/employer" className="hover:text-brand-orange">Dashboard Perusahaan</Link></li>
            <li><Link href="/login" className="hover:text-brand-orange">Masuk</Link></li>
          </ul>
        </div>

        <div>
          <h3 className="font-heading text-sm font-bold uppercase tracking-wider text-white">Kontak & Informasi</h3>
          <ul className="mt-4 space-y-3 text-sm text-brand-light/80">
            <li className="flex items-start gap-2.5"><MapPin className="mt-0.5 h-4 w-4 shrink-0 text-brand-orange" /> {settings.address}</li>
            <li className="flex items-center gap-2.5"><Mail className="h-4 w-4 shrink-0 text-brand-orange" /> {settings.contactEmail}</li>
            <li className="flex items-center gap-2.5"><Phone className="h-4 w-4 shrink-0 text-brand-orange" /> {settings.contactPhone}</li>
          </ul>
          <div className="mt-5 space-y-2 text-xs text-brand-light/60">
            <div><Link href="/informasi/kebijakan-privasi" className="hover:text-white">Kebijakan Privasi</Link></div>
            <div><Link href="/informasi/syarat-dan-ketentuan" className="hover:text-white">Syarat dan Ketentuan</Link></div>
            <div><Link href="/informasi/disclaimer" className="hover:text-white">Disclaimer</Link></div>
          </div>
        </div>
      </div>

      <div className="border-t border-white/10">
        <div className="container-main flex flex-col gap-3 py-5 text-xs text-brand-light/60 sm:flex-row sm:items-center sm:justify-between">
          <p>© {new Date().getFullYear()} SUMBARHUB · LokerSumbarHub &amp; TugasKawan. Seluruh hak cipta dilindungi.</p>
          <p>Jangan pernah membayar biaya pendaftaran atau rekrutmen kepada pihak yang tidak dapat diverifikasi.</p>
        </div>
      </div>
    </footer>
  );
}
