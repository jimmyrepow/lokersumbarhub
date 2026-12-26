export const dynamic = "force-dynamic";

import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, BriefcaseBusiness, GraduationCap, Mail, MapPin, Phone } from "lucide-react";
import { SiteShell } from "@/components/layout/site-shell";
import {getDb, preloadDb } from "@/lib/db";
import { getSiteProfile } from "@/tugaskawan/lib/services/profile";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  path: "/kontak",
  title: "Kontak SUMBARHUB",
  description:
    "Hubungi LokerSumbarHub untuk informasi karier dan lowongan kerja, atau TugasKawan untuk konsultasi pendampingan akademik dan layanan kreatif di Sumatera Barat.",
});

export default async function KontakPage() {
  await preloadDb();
  const { settings } = getDb();
  const tugaskawanSite = await getSiteProfile();
  return (
    <SiteShell>
      <div className="border-b border-line bg-brand-pale py-12">
        <div className="container-main grid items-center gap-6 sm:grid-cols-[1fr_auto]">
          <div>
          <span className="text-xs font-bold uppercase tracking-wider text-brand-orange">Kontak</span>
          <h1 className="mt-3 font-heading text-3xl font-extrabold text-brand-navy sm:text-4xl">Hubungi Layanan yang Tepat</h1>
          <p className="mt-3 max-w-2xl text-sm leading-relaxed text-ink-secondary sm:text-base">
            SUMBARHUB menyediakan dua jalur kontak terpisah agar kebutuhan karier dan kebutuhan akademik ditangani oleh tim yang tepat.
          </p>
          </div>
          <Image
            src="/images/sumbarhub/friendly-customer-support-illustration.webp"
            alt="Petugas dukungan siap membantu pengguna"
            width={300}
            height={200}
            sizes="(max-width: 640px) 220px, 300px"
            className="mx-auto h-auto w-56 object-contain sm:w-64"
          />
        </div>
      </div>

      <section className="py-16">
        <div className="container-main grid gap-6 lg:grid-cols-2">
          <article className="card-base flex flex-col p-7">
            <div className="flex items-center gap-3">
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-brand-soft text-brand-primary">
                <BriefcaseBusiness className="h-6 w-6" />
              </div>
              <div>
                <span className="text-[10px] font-bold uppercase tracking-wider text-brand-primary">01 · Karier &amp; Lowongan Kerja</span>
                <h2 className="font-heading text-xl font-bold text-brand-navy">LokerSumbarHub</h2>
              </div>
            </div>
            <p className="mt-4 text-sm leading-relaxed text-ink-secondary">
              Untuk pertanyaan lowongan kerja, verifikasi perusahaan, pelaporan lowongan mencurigakan, dan kerja sama rekrutmen.
            </p>
            <ul className="mt-6 space-y-3 text-sm text-ink">
              <li className="flex items-start gap-2.5"><MapPin className="mt-0.5 h-4 w-4 shrink-0 text-brand-orange" /> {settings.address}</li>
              <li className="flex items-center gap-2.5"><Mail className="h-4 w-4 shrink-0 text-brand-orange" /> {settings.contactEmail}</li>
              <li className="flex items-center gap-2.5"><Phone className="h-4 w-4 shrink-0 text-brand-orange" /> {settings.contactPhone}</li>
            </ul>
            <div className="mt-auto flex flex-wrap gap-3 pt-7">
              <Link href="/loker" className="btn-primary">Buka Portal Loker <ArrowRight className="h-4 w-4" /></Link>
              <Link href="/lapor" className="btn-outline">Lapor Lowongan</Link>
            </div>
          </article>

          <article className="tk-scope card flex flex-col border-[#D9CEBB] bg-[#FFF5DF]/70 p-7">
            <div className="flex items-center gap-3">
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#F27A35] text-[#142746]">
                <GraduationCap className="h-6 w-6" />
              </div>
              <div>
                <span className="text-[10px] font-bold uppercase tracking-wider text-[#B4470F]">02 · Akademik &amp; Layanan Kreatif</span>
                <h2 className="font-display text-xl font-bold text-[#142746]">TugasKawan</h2>
              </div>
            </div>
            <p className="mt-4 text-sm leading-relaxed text-[#4b5a70]">
              Untuk konsultasi pendampingan akademik, desain presentasi, olah data, penyuntingan, dan layanan digital.
            </p>
            <ul className="mt-6 space-y-3 text-sm text-[#142746]">
              <li>WhatsApp: <a className="font-semibold underline" href={`https://wa.me/${tugaskawanSite.whatsapp}`} target="_blank" rel="noopener noreferrer">+{tugaskawanSite.whatsapp}</a></li>
              <li>Instagram: <a className="font-semibold underline" href={`https://www.instagram.com/${tugaskawanSite.instagram}/`} target="_blank" rel="noopener noreferrer">{tugaskawanSite.instagramHandle}</a></li>
              <li>Jam layanan: 07.00 - 23.00 WIB</li>
            </ul>
            <div className="mt-auto flex flex-wrap gap-3 pt-7">
              <Link href="/tugaskawan/#konsultasi" className="btn-primary">Form Konsultasi <ArrowRight className="h-4 w-4" /></Link>
              <Link href="/tugaskawan/layanan" className="btn-outline">Lihat Layanan</Link>
            </div>
          </article>
        </div>
      </section>
    </SiteShell>
  );
}
