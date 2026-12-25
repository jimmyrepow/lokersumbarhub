import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowRight,
  BriefcaseBusiness,
  GraduationCap,
  MapPin,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { Footer } from "@/components/layout/footer";
import { Navbar } from "@/components/layout/navbar";
import { HubLogo } from "@/components/brand/hub-logo";
import { JsonLd } from "@/components/seo/json-ld";
import { organizationJsonLd, pageMetadata, websiteJsonLd } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  title: "SUMBARHUB – Platform Informasi dan Layanan Sumatera Barat",
  description:
    "Satu tempat untuk menemukan peluang karier dan mendapatkan dukungan akademik serta layanan kreatif di Sumatera Barat.",
  path: "/",
  keywords: [
    "SUMBARHUB",
    "platform Sumatera Barat",
    "LokerSumbarHub",
    "TugasKawan",
    "lowongan kerja Padang",
    "pendampingan akademik Padang",
  ],
});

const services = [
  {
    eyebrow: "01 — KARIER & LOWONGAN KERJA",
    name: "LokerSumbarHub",
    tagline: "Your Career Starts Here.",
    description:
      "Cari lowongan kerja, informasi karier, dan peluang kerja di Sumatera Barat. Kelola CV, lamar lowongan, dan pantau status lamaran dalam satu portal karier yang profesional.",
    href: "/loker",
    cta: "Lihat lowongan",
    points: ["Lowongan terverifikasi & termoderasi", "19 kabupaten/kota Sumbar", "Dashboard pencari kerja & perusahaan"],
    icon: BriefcaseBusiness,
    visual: "from-[#1255A0] to-[#102D5C]",
    chip: "bg-brand-soft text-brand-primary",
    button: "btn-primary",
  },
  {
    eyebrow: "02 — AKADEMIK & LAYANAN KREATIF",
    name: "TugasKawan",
    tagline: "Your Academic & Creative Partner.",
    description:
      "Pendampingan akademik, desain presentasi, olah data, dan layanan digital. Konsultasi dulu sebelum memesan, dengan pendekatan yang menjaga integritas akademik.",
    href: "/tugaskawan",
    cta: "Lihat layanan",
    points: ["Konsultasi & penyuntingan akademik", "PPT, desain & olah data", "Portfolio dan formulir konsultasi"],
    icon: GraduationCap,
    visual: "from-brand-soft to-brand-pale",
    chip: "bg-white text-brand-primary",
    button: "btn-primary",
  },
] as const;

export default function HubHomePage() {
  return (
    <>
      <JsonLd data={[organizationJsonLd(), websiteJsonLd()]} />
      <Navbar />
      <main id="konten-utama" className="flex-1">
        <section className="relative overflow-hidden bg-gradient-to-b from-brand-pale via-white to-surface-soft">
          <div className="pointer-events-none absolute -right-32 -top-24 h-96 w-96 rounded-full bg-brand-light/30 blur-3xl" />
          <div className="pointer-events-none absolute -left-24 top-64 h-72 w-72 rounded-full bg-brand-orange/10 blur-3xl" />
          <div className="container-main relative py-14 sm:py-20">
            <div className="mx-auto max-w-3xl text-center">
              <div className="inline-flex items-center gap-2 rounded-full border border-brand-light bg-white px-4 py-1.5 text-xs font-semibold text-brand-primary shadow-soft">
                <Sparkles className="h-3.5 w-3.5 text-brand-orange" />
                SUMBARHUB · One Hub. Two Solutions.
              </div>
              <h1 className="mt-6 font-heading text-[36px] font-extrabold leading-[1.12] text-brand-navy sm:text-[52px]">
                Temukan Peluang. Kembangkan Potensi.
              </h1>
              <p className="mx-auto mt-5 max-w-2xl text-base leading-relaxed text-ink-secondary sm:text-lg">
                Satu tempat untuk menemukan peluang karier dan mendapatkan dukungan akademik serta layanan kreatif di Sumatera Barat.
              </p>
              <div className="mt-6 flex flex-wrap items-center justify-center gap-3 text-xs font-medium text-ink-secondary">
                <span className="inline-flex items-center gap-1.5"><MapPin className="h-4 w-4 text-brand-primary" /> Padang · Sumatera Barat</span>
                <span className="inline-flex items-center gap-1.5"><ShieldCheck className="h-4 w-4 text-brand-orange" /> Dua layanan, identitas masing-masing</span>
              </div>
            </div>

            <div className="mt-12 grid gap-6 lg:grid-cols-2">
              {services.map((service) => {
                const Icon = service.icon;
                return (
                  <article
                    key={service.name}
                    className="card-base flex flex-col overflow-hidden border-line transition-all hover:-translate-y-1 hover:shadow-lift"
                  >
                    <div className={`relative flex items-center justify-between gap-4 bg-gradient-to-br ${service.visual} px-6 py-7 sm:px-8`}>
                      <div>
                        <span className={`inline-flex rounded-full px-3 py-1 text-[10px] font-bold uppercase tracking-wider ${service.chip}`}>
                          {service.eyebrow}
                        </span>
                        <h2 className={`mt-4 font-heading text-2xl font-extrabold sm:text-3xl ${service.name === "TugasKawan" ? "text-brand-navy" : "text-white"}`}>
                          {service.name}
                        </h2>
                        <p className={`mt-1 text-sm font-semibold ${service.name === "TugasKawan" ? "text-brand-primary" : "text-brand-light"}`}>
                          {service.tagline}
                        </p>
                      </div>
                      <div className={`flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl ${service.name === "TugasKawan" ? "bg-brand-primary text-white" : "bg-white/15 text-white"}`}>
                        <Icon className="h-7 w-7" />
                      </div>
                    </div>
                    <div className="flex flex-1 flex-col p-6 sm:p-8">
                      <p className="text-sm leading-relaxed text-ink-secondary sm:text-base">{service.description}</p>
                      <ul className="mt-5 space-y-2.5 text-sm text-ink">
                        {service.points.map((point) => (
                          <li key={point} className="flex items-start gap-2.5">
                            <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-brand-orange" />
                            <span>{point}</span>
                          </li>
                        ))}
                      </ul>
                      <div className="mt-auto pt-7">
                        <Link href={service.href} className={`${service.button} w-full`}>
                          {service.cta} <ArrowRight className="h-4 w-4" />
                        </Link>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          </div>
        </section>

        <section className="border-y border-line bg-white py-14">
          <div className="container-main grid items-center gap-8 lg:grid-cols-[1fr_auto]">
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-brand-orange">Satu Ekosistem Brand</span>
              <h2 className="mt-2 font-heading text-2xl font-extrabold text-brand-navy sm:text-3xl">
                Satu website, dua layanan, dua identitas media sosial
              </h2>
              <p className="mt-3 max-w-2xl text-sm leading-relaxed text-ink-secondary">
                LokerSumbarHub dan TugasKawan berbagi satu platform dan satu sistem, tetapi memiliki halaman, navigasi, kontak, serta pengalaman pengguna masing-masing agar tidak saling membingungkan.
              </p>
            </div>
            <HubLogo href="/" />
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
