import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, BadgeCheck, Building2, MapPin, ShieldCheck, Target, Users } from "lucide-react";
import { SiteShell } from "@/components/layout/site-shell";
import { RumahGadangIllustration } from "@/components/illustrations/rumah-gadang";

export const metadata: Metadata = {
  title: "Tentang Kami",
  description: "Tentang LokerSumbarHub, portal informasi dan pencarian lowongan kerja khusus Sumatera Barat.",
};

export default function TentangPage() {
  return (
    <SiteShell>
      <div className="border-b border-line bg-brand-pale py-12">
        <div className="container-main grid items-center gap-10 lg:grid-cols-[1.1fr_0.9fr]">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-brand-orange">Tentang LokerSumbarHub</span>
            <h1 className="mt-3 font-heading text-3xl font-extrabold leading-tight text-brand-navy sm:text-4xl">
              Temukan Peluang, Bangun Karier di Sumatera Barat
            </h1>
            <p className="mt-4 text-sm leading-relaxed text-ink-secondary sm:text-base">
              LokerSumbarHub adalah platform informasi dan pencarian lowongan kerja yang berfokus pada seluruh kabupaten dan kota di Sumatera Barat. Kami menghubungkan pencari kerja, perusahaan, HRD, dan komunitas tenaga kerja lokal dalam satu ekosistem yang transparan dan mudah digunakan.
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Link href="/lowongan" className="btn-primary">Cari Lowongan</Link>
              <Link href="/register?type=employer" className="btn-outline">Daftarkan Perusahaan</Link>
            </div>
          </div>
          <div className="mx-auto w-full max-w-md"><RumahGadangIllustration /></div>
        </div>
      </div>

      <section className="py-16">
        <div className="container-main">
          <div className="grid gap-6 md:grid-cols-3">
            {[
              { Icon: Target, title: "Misi Kami", text: "Menghadirkan informasi lowongan kerja yang akurat, mudah diakses, dan relevan bagi masyarakat Sumatera Barat dari lulusan SMA/SMK hingga profesional." },
              { Icon: ShieldCheck, title: "Kepercayaan & Moderasi", text: "Setiap pengajuan lowongan melalui proses moderasi. Status terverifikasi hanya diberikan admin setelah pemeriksaan identitas perusahaan." },
              { Icon: MapPin, title: "Identitas Lokal", text: "Mengangkat potensi tenaga kerja daerah dengan struktur wilayah 19 kabupaten/kota dan inspirasi budaya Minangkabau yang tetap modern." },
            ].map(({ Icon, title, text }) => (
              <div key={title} className="card-base p-6">
                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-brand-soft text-brand-primary"><Icon className="h-6 w-6" /></div>
                <h2 className="mt-4 font-heading text-lg font-bold text-brand-navy">{title}</h2>
                <p className="mt-2 text-sm leading-relaxed text-ink-secondary">{text}</p>
              </div>
            ))}
          </div>

          <div className="mt-12 rounded-2xl border border-warning/35 bg-[#FFF8E9] p-6">
            <h2 className="font-heading text-lg font-bold text-[#8A5A00]">Status Data & Demo</h2>
            <p className="mt-2 text-sm leading-relaxed text-[#8A5A00]/90">
              Saat ini LokerSumbarHub berjalan dengan <strong>data demo</strong> untuk menunjukkan alur kerja platform secara lengkap. Seluruh perusahaan contoh diberi label <strong>Data Demo</strong>, belum terverifikasi, dan bukan merupakan lowongan atau perusahaan sungguhan. Saat dihubungkan ke database produksi dan Supabase Auth, statistik serta daftar lowongan akan berasal dari data riil hasil moderasi.
            </p>
          </div>

          <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {[
              { Icon: Users, label: "Pencari Kerja", text: "Profil, CV, lamaran, dan notifikasi terpusat." },
              { Icon: Building2, label: "Perusahaan & HRD", text: "Profil perusahaan, pasang lowongan, kelola kandidat." },
              { Icon: BadgeCheck, label: "Verifikasi Admin", text: "Moderasi lowongan dan verifikasi identitas perusahaan." },
              { Icon: ArrowRight, label: "Komunitas Sumbar", text: "Artikel karier dan panduan mencari kerja aman." },
            ].map(({ Icon, label, text }) => (
              <div key={label} className="rounded-xl border border-line bg-surface-soft p-5">
                <Icon className="h-5 w-5 text-brand-primary" />
                <h3 className="mt-3 font-heading text-sm font-bold text-brand-navy">{label}</h3>
                <p className="mt-1 text-xs leading-relaxed text-ink-secondary">{text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </SiteShell>
  );
}
