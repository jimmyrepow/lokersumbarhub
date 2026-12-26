import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, BriefcaseBusiness, GraduationCap, MapPin, ShieldCheck, Sparkles } from "lucide-react";
import { SiteShell } from "@/components/layout/site-shell";
import { HubLogo } from "@/components/brand/hub-logo";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  path: "/tentang",
  title: "Tentang SUMBARHUB",
  description:
    "SUMBARHUB adalah platform layanan digital untuk pencari kerja, mahasiswa, dan masyarakat Sumatera Barat, dengan dua produk: LokerSumbarHub dan TugasKawan.",
});

export default function TentangPage() {
  return (
    <SiteShell>
      <div className="border-b border-line bg-brand-pale py-12">
        <div className="container-main grid items-center gap-10 lg:grid-cols-[1.1fr_0.9fr]">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-brand-orange">Tentang Platform</span>
            <h1 className="mt-3 font-heading text-3xl font-extrabold leading-tight text-brand-navy sm:text-4xl">
              SUMBARHUB — The Digital Ecosystem of West Sumatra
            </h1>
            <p className="mt-4 text-sm leading-relaxed text-ink-secondary sm:text-base">
              Satu platform untuk informasi karier dan dukungan akademik di Sumatera Barat. SUMBARHUB menaungi dua layanan dengan identitas dan pengalaman pengguna masing-masing: <strong>LokerSumbarHub</strong> untuk karier dan lowongan kerja, serta <strong>TugasKawan</strong> untuk pendampingan akademik, layanan kreatif, dan kebutuhan digital.
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Link href="/loker" className="btn-primary">Buka LokerSumbarHub <ArrowRight className="h-4 w-4" /></Link>
              <Link href="/tugaskawan" className="btn-orange">Buka TugasKawan <ArrowRight className="h-4 w-4" /></Link>
            </div>
          </div>
          <div className="flex justify-center">
            <div className="card-base flex w-full max-w-md flex-col gap-4 p-8">
              <Image
                src="/images/sumbarhub/logo.webp"
                alt="Emblem SUMBARHUB: perisai biru, mahkota, koper putih, dan orbit oranye"
                width={512}
                height={341}
                priority
                className="mx-auto h-24 w-auto object-contain"
              />
              <HubLogo href="/" />
              <p className="text-sm font-semibold text-brand-navy">One Hub. Two Solutions.</p>
              <div className="grid gap-3 sm:grid-cols-2">
                <div className="rounded-xl bg-brand-soft p-4">
                  <BriefcaseBusiness className="h-5 w-5 text-brand-primary" />
                  <p className="mt-2 text-sm font-bold text-brand-navy">01 · LokerSumbarHub</p>
                  <p className="mt-1 text-xs text-ink-secondary">Karier &amp; lowongan kerja</p>
                </div>
                <div className="rounded-xl bg-[#FFF5DF] p-4">
                  <GraduationCap className="h-5 w-5 text-[#B4470F]" />
                  <p className="mt-2 text-sm font-bold text-[#142746]">02 · TugasKawan</p>
                  <p className="mt-1 text-xs text-[#4b5a70]">Akademik &amp; layanan kreatif</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <section className="py-16">
        <div className="container-main">
          <div className="mb-10 overflow-hidden rounded-2xl border border-line bg-white shadow-soft">
            <Image
              src="/images/sumbarhub/ekosistem-karier-dan-pendidikan-digital.webp"
              alt="Ilustrasi ekosistem digital karier dan pendidikan SUMBARHUB di Sumatera Barat"
              width={1400}
              height={700}
              className="h-auto w-full"
            />
          </div>
          <div className="grid gap-6 md:grid-cols-3">
            {[
              { Icon: Sparkles, title: "Satu Ekosistem", text: "Satu domain, satu sistem utama, dan satu database dengan pemisahan modul serta hak akses yang jelas untuk setiap layanan." },
              { Icon: ShieldCheck, title: "Identitas Terpisah", text: "Portal karier profesional dan layanan akademik tidak dicampurkan: halaman, navigasi, formulir, kontak, dan media sosial masing-masing." },
              { Icon: MapPin, title: "Identitas Lokal", text: "Dibangun untuk pencari kerja, mahasiswa, dan masyarakat Padang serta seluruh kabupaten/kota di Sumatera Barat." },
            ].map(({ Icon, title, text }) => (
              <div key={title} className="card-base p-6">
                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-brand-soft text-brand-primary"><Icon className="h-6 w-6" /></div>
                <h2 className="mt-4 font-heading text-lg font-bold text-brand-navy">{title}</h2>
                <p className="mt-2 text-sm leading-relaxed text-ink-secondary">{text}</p>
              </div>
            ))}
          </div>

          <div className="mt-12 overflow-hidden rounded-2xl border border-line bg-white shadow-soft">
            <Image
              src="/images/about/about-ecosystem.webp"
              alt="Ekosistem SUMBARHUB: layanan karier dan akademik terintegrasi"
              width={1400}
              height={700}
              className="h-auto w-full"
            />
          </div>

          <div className="mt-12 rounded-2xl border border-warning/35 bg-[#FFF8E9] p-6">
            <h2 className="font-heading text-lg font-bold text-[#8A5A00]">Status Data &amp; Demo</h2>
            <p className="mt-2 text-sm leading-relaxed text-[#8A5A00]/90">
              Modul loker saat ini berjalan dengan <strong>data demo</strong> untuk menunjukkan alur kerja platform secara lengkap. Seluruh perusahaan contoh diberi label <strong>Data Demo</strong>, belum terverifikasi, dan bukan lowongan sungguhan. Sebelum menerima data produksi, ganti kredensial demo, aktifkan penyimpanan persisten, dan uji seluruh alur moderasi.
            </p>
          </div>
        </div>
      </section>
    </SiteShell>
  );
}
