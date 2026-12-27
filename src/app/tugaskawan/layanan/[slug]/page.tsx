import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { notFound } from "next/navigation";
import { services } from "@/tugaskawan/data/services";
import { links } from "@/tugaskawan/config/links";
import { site } from "@/tugaskawan/config/site";
import { pageMetadata } from "@/lib/seo";

const aliases: Record<string, string> = {
  "olah-data": "data",
  "ppt": "desain",
  "presentasi": "desain",
};

function findService(slug: string) {
  const target = aliases[slug] ?? slug;
  return services.find((item) => item.slug === target) ?? null;
}

type Props = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return [...services.map((item) => ({ slug: item.slug })), ...Object.keys(aliases).map((slug) => ({ slug }))];
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const service = findService(slug);
  if (!service) return pageMetadata({ title: "Layanan Tidak Ditemukan", description: "Layanan tidak ditemukan di TugasKawan.", path: `/tugaskawan/layanan/${slug}`, noIndex: true });
  return pageMetadata({
    path: `/tugaskawan/layanan/${service.slug}`,
    title: service.title,
    description: `${service.desc} Pendampingan dan konsultasi ${site.name} by ${site.parentBrand} di Padang & Sumatera Barat.`,
    image: "/tugaskawan/og-image.webp",
    imageAlt: `${service.title} — TugasKawan`,
    siteName: "TugasKawan by SUMBARHUB",
  });
}

export default async function ServiceDetailPage({ params }: Props) {
  const { slug } = await params;
  const service = findService(slug);
  if (!service) notFound();

  return (
    <div className="mx-auto max-w-5xl px-4 py-14 sm:px-6 lg:px-8">
      <nav aria-label="Breadcrumb" className="mb-8 flex flex-wrap items-center gap-2 text-[13px] text-[#6a7687]">
        <Link href={links.home} className="hover:text-[#F27A35]">TugasKawan</Link>
        <span>/</span>
        <Link href={links.services} className="hover:text-[#F27A35]">Layanan</Link>
        <span>/</span>
        <span className="font-semibold text-[#142746]">{service.title}</span>
      </nav>

      <div className="card p-7 sm:p-10">
        <span className="section-label">{service.num} · {service.value}</span>
        <h1 className="font-display mt-3 text-3xl font-bold text-[#142746] sm:text-4xl">{service.title}</h1>
        <p className="mt-4 max-w-3xl text-[15px] leading-relaxed text-[#4b5a70]">{service.desc}</p>

        <h2 className="font-display mt-9 text-xl font-bold text-[#142746]">Cakupan pendampingan</h2>
        <ul className="mt-4 grid gap-3 sm:grid-cols-2">
          {service.items.map((item) => (
            <li key={item} className="flex items-start gap-3 rounded-xl border border-[#E6D9C2] bg-[#FFFBEF] p-4 text-[14px] text-[#142746]">
              <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-[#F27A35]" />
              <span>{item}</span>
            </li>
          ))}
        </ul>

        <div className="mt-9 grid gap-6 rounded-xl border border-[#F2C58F] bg-[#FFF2DC] p-5 sm:grid-cols-[1fr_220px] sm:items-center">
          <p className="text-[14px] leading-relaxed text-[#7A4300]">
            <strong>Pendekatan kami:</strong> pendampingan, konsultasi, penyuntingan, dan bantuan teknis yang menjaga integritas akademik. Diskusikan kebutuhan Anda terlebih dahulu sebelum memesan.
          </p>
          <div className="tk-illus-frame rounded-xl bg-[#F5F9FF] p-2">
            <Image
              src="/tugaskawan/images/ilustrasi-integritas.webp"
              alt="Ilustrasi pendampingan yang menjaga integritas akademik"
              width={900}
              height={600}
              sizes="220px"
              className="h-auto w-full object-contain"
            />
          </div>
        </div>

        <div className="mt-8 flex flex-wrap gap-3">
          <Link href={links.consultation} className="btn-primary">{service.cta}</Link>
          <Link href={links.services} className="btn-outline">Semua Layanan</Link>
        </div>
      </div>
    </div>
  );
}
