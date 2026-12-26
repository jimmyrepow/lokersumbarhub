import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  BriefcaseBusiness,
  GraduationCap,
  MapPin,
  ShieldCheck,
} from "lucide-react";
import { Footer } from "@/components/layout/footer";
import { Navbar } from "@/components/layout/navbar";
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
    eyebrow: "Lowongan kerja",
    name: "LokerSumbarHub",
    tagline: "Cari kerja di Sumatera Barat",
    description: "Temukan lowongan, siapkan CV, lalu pantau lamaran Anda dalam satu tempat.",
    href: "/loker",
    cta: "Lihat lowongan",
    points: ["Lowongan ditinjau sebelum ditayangkan", "Informasi dari berbagai daerah di Sumbar", "Fitur untuk pencari kerja dan perusahaan"],
    icon: BriefcaseBusiness,
    iconStyle: "bg-brand-primary text-white",
    image: "/images/sumbarhub/modern-job-search-illustration.webp",
    imageAlt: "Pencari kerja memeriksa daftar lowongan melalui laptop",
    imagePanel: "bg-[#EAF3FC]",
  },
  {
    eyebrow: "Akademik dan layanan kreatif",
    name: "TugasKawan",
    tagline: "Pendampingan yang jelas, dari awal",
    description: "Diskusikan kebutuhan akademik atau kreatif Anda sebelum menentukan layanan yang sesuai.",
    href: "/tugaskawan",
    cta: "Lihat layanan",
    points: ["Konsultasi dan penyuntingan", "Presentasi, desain, dan olah data", "Cakupan pekerjaan dibicarakan lebih dulu"],
    icon: GraduationCap,
    iconStyle: "bg-brand-soft text-brand-primary",
    image: "/images/sumbarhub/creative-learning-essentials.webp",
    imageAlt: "Ilustrasi topi wisuda, buku, dan laptop untuk layanan akademik dan kreatif",
    imagePanel: "bg-[#FFF5DF]",
  },
] as const;

export default function HubHomePage() {
  return (
    <div className="sh-theme">
      <JsonLd data={[organizationJsonLd(), websiteJsonLd()]} />
      <Navbar />
      <main id="konten-utama" className="flex-1">
        <section className="border-b border-line bg-brand-pale">
          <div className="container-main py-12 sm:py-16">
            <div className="mx-auto max-w-3xl text-center">
              <p className="text-sm font-semibold text-brand-primary">Satu platform untuk Sumatera Barat</p>
              <h1 className="mt-4 font-heading text-3xl font-bold leading-tight text-brand-navy sm:text-5xl">
                Lowongan dan layanan di Sumatera Barat.
              </h1>
              <p className="mx-auto mt-4 max-w-2xl text-base leading-relaxed text-ink-secondary">
                Cari lowongan atau bicarakan kebutuhan akademik dan kreatif Anda. Kedua layanan tersedia dalam satu platform.
              </p>
              <div className="mt-5 flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-sm text-ink-secondary">
                <span className="inline-flex items-center gap-2"><MapPin className="h-4 w-4 text-brand-primary" /> Padang dan Sumatera Barat</span>
                <span className="inline-flex items-center gap-2"><ShieldCheck className="h-4 w-4 text-brand-primary" /> Dua layanan dalam satu platform</span>
              </div>
            </div>

            <div className="mx-auto mt-10 max-w-4xl overflow-hidden rounded-2xl border border-line bg-white shadow-soft">
              <Image
                src="/images/sumbarhub/ekosistem-digital-pendidikan-dan-karier.webp"
                alt="Ilustrasi ekosistem digital pendidikan dan karier SUMBARHUB di Sumatera Barat"
                width={1400}
                height={788}
                priority
                className="h-auto w-full"
              />
            </div>

            <div className="mt-10 grid gap-5 lg:grid-cols-2">
              {services.map((service) => {
                const Icon = service.icon;
                return (
                  <article
                    key={service.name}
                    className="card-base flex flex-col overflow-hidden"
                  >
                    <div className="flex items-start gap-4 border-b border-line p-5 sm:p-6">
                      <span className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-lg ${service.iconStyle}`}>
                        <Icon className="h-5 w-5" aria-hidden="true" />
                      </span>
                      <div>
                        <p className="text-sm font-semibold text-brand-primary">{service.eyebrow}</p>
                        <h2 className="mt-1 font-heading text-xl font-bold text-brand-navy sm:text-2xl">{service.name}</h2>
                        <p className="mt-1 text-sm text-ink-secondary">{service.tagline}</p>
                      </div>
                    </div>
                    <div className={`flex items-center justify-center border-b border-line px-5 py-3 ${service.imagePanel}`}>
                      <Image
                        src={service.image}
                        alt={service.imageAlt}
                        width={1400}
                        height={933}
                        sizes="(max-width: 1024px) 100vw, 50vw"
                        className="h-36 w-full object-contain sm:h-44"
                      />
                    </div>
                    <div className="flex flex-1 flex-col p-5 sm:p-6">
                      <p className="text-base leading-relaxed text-ink-secondary">{service.description}</p>
                      <ul className="mt-4 space-y-2 text-[15px] leading-relaxed text-ink">
                        {service.points.map((point) => (
                          <li key={point} className="flex items-start gap-2.5">
                            <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-brand-primary" aria-hidden="true" />
                            {point}
                          </li>
                        ))}
                      </ul>
                      <div className="mt-auto pt-7">
                        <Link href={service.href} className="btn-primary w-full">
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

        <section className="border-t border-line bg-white py-12 sm:py-14">
          <div className="container-main grid items-center gap-8 lg:grid-cols-[minmax(0,1fr)_360px]">
            <div>
              <span className="text-sm font-semibold text-brand-primary">Tentang SUMBARHUB</span>
              <h2 className="mt-2 font-heading text-2xl font-extrabold text-brand-navy sm:text-3xl">
                Satu platform, dua layanan yang berbeda
              </h2>
              <p className="mt-3 max-w-2xl text-base leading-relaxed text-ink-secondary">
                LokerSumbarHub membantu pencarian kerja. TugasKawan menyediakan pendampingan akademik dan layanan kreatif. Keduanya memiliki halaman dan alur layanan masing-masing.
              </p>
              <Link href="/tentang" className="btn-outline mt-6 w-fit">
                Kenali SUMBARHUB <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
            <div className="mx-auto w-full max-w-md rounded-2xl border border-line bg-[#F5F9FF] p-3 sm:p-5">
              <Image
                src="/images/sumbarhub/digital-ecosystem-community-illustration.webp"
                alt="Komunitas akademik dan kreatif dalam ekosistem digital SUMBARHUB"
                width={1400}
                height={788}
                sizes="(max-width: 1024px) 90vw, 360px"
                className="h-auto w-full object-contain"
              />
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
}
