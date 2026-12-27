import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { ArrowRight, Clock, Instagram, MessageCircle, ShieldCheck } from "lucide-react";
import { links } from "@/tugaskawan/config/links";
import { getSiteProfile } from "@/tugaskawan/lib/services/profile";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  path: "/tugaskawan/kontak",
  title: "Kontak",
  description: "Hubungi TugasKawan by SUMBARHUB untuk konsultasi pendampingan akademik, desain presentasi, olah data, dan layanan digital di Padang & Sumatera Barat.",
  image: "/tugaskawan/og-image.webp",
  siteName: "TugasKawan by SUMBARHUB",
});

export default async function TugasKawanKontakPage() {
  const site = await getSiteProfile();
  return (
    <div className="mx-auto max-w-4xl px-4 py-14 sm:px-6 lg:px-8">
      <span className="section-label">Kontak · {site.name} by {site.parentBrand}</span>
      <div className="mt-3 grid gap-8 lg:grid-cols-[1fr_320px] lg:items-start">
        <div>
          <h1 className="font-display text-3xl font-bold text-[#142746] sm:text-4xl">Konsultasi Kebutuhan Akademik &amp; Kreatif</h1>
          <p className="mt-4 max-w-2xl text-[15px] leading-relaxed text-[#4b5a70]">
            Ceritakan kebutuhan Anda lebih dulu. Tim TugasKawan akan membantu menentukan bentuk pendampingan, penyuntingan, desain, atau bantuan teknis yang tepat.
          </p>
        </div>
        <div className="tk-illus-frame rounded-2xl bg-[#F5F9FF] p-3">
          <Image
            src="/tugaskawan/images/ilustrasi-konsultasi.webp"
            alt="Ilustrasi konsultasi pendampingan TugasKawan"
            width={900}
            height={600}
            sizes="(max-width: 1024px) 100vw, 320px"
            className="h-auto w-full object-contain"
          />
        </div>
      </div>

      <div className="mt-9 grid gap-5 sm:grid-cols-2">
        <div className="card p-6">
          <MessageCircle className="h-6 w-6 text-[#F27A35]" />
          <h2 className="font-display mt-3 text-lg font-bold text-[#142746]">WhatsApp</h2>
          <p className="mt-2 text-[14px] text-[#4b5a70]">Respons cepat untuk konsultasi awal.</p>
          <a className="btn-primary mt-5 inline-flex" href={`https://wa.me/${site.whatsapp}`} target="_blank" rel="noopener noreferrer">
            Chat +{site.whatsapp} <ArrowRight className="h-4 w-4" />
          </a>
        </div>
        <div className="card p-6">
          <Instagram className="h-6 w-6 text-[#F27A35]" />
          <h2 className="font-display mt-3 text-lg font-bold text-[#142746]">Instagram</h2>
          <p className="mt-2 text-[14px] text-[#4b5a70]">Ikuti update layanan dan contoh hasil.</p>
          <a className="btn-outline mt-5 inline-flex" href={`https://www.instagram.com/${site.instagram}/`} target="_blank" rel="noopener noreferrer">
            {site.instagramHandle} <ArrowRight className="h-4 w-4" />
          </a>
        </div>
      </div>

      <div className="mt-6 grid gap-5 sm:grid-cols-2">
        <div className="card flex items-start gap-3 p-6">
          <Clock className="mt-0.5 h-5 w-5 shrink-0 text-[#F27A35]" />
          <div>
            <h2 className="font-display text-base font-bold text-[#142746]">Jam Layanan</h2>
            <p className="mt-1 text-[14px] text-[#4b5a70]">07.00 - 23.00 WIB, Senin - Minggu</p>
          </div>
        </div>
        <div className="card flex items-start gap-3 p-6">
          <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-[#F27A35]" />
          <div>
            <h2 className="font-display text-base font-bold text-[#142746]">Integritas Akademik</h2>
            <p className="mt-1 text-[14px] text-[#4b5a70]">Fokus pada pendampingan, konsultasi, dan penyuntingan.</p>
          </div>
        </div>
      </div>

      <div className="mt-8 flex flex-wrap gap-3">
        <Link href={links.consultation} className="btn-primary">Isi Form Konsultasi <ArrowRight className="h-4 w-4" /></Link>
        <Link href="/" className="btn-outline">Kembali ke SUMBARHUB</Link>
      </div>
    </div>
  );
}
