import Image from "next/image";
import Link from "next/link";
import { FooterColumn } from "@/tugaskawan/components/layout/FooterColumn";
import { brandImages } from "@/tugaskawan/config/images";
import { links } from "@/tugaskawan/config/links";
import { buildFooterContactLinks, footerExploreLinks } from "@/tugaskawan/config/navigation";
import { site, type SiteConfig } from "@/tugaskawan/config/site";

export function Footer({ profile = site }: { profile?: SiteConfig }) {
  return (
    <footer className="bg-[#0D1B32] text-[#FFF5DF]">
      <div className="container-shell grid gap-10 py-14 md:grid-cols-2 lg:grid-cols-4">
        <div>
          <div className="flex items-center gap-2.5">
            <Image
              src={brandImages.logo}
              alt=""
              width={40}
              height={40}
              loading="lazy"
              className="h-10 w-10 flex-none object-contain"
            />
            <span className="font-display text-2xl font-bold">
              {site.name}
              <span className="text-[#F27A35]">.</span>
            </span>
          </div>
          <p className="mt-1 text-[11px] font-semibold tracking-[0.18em] text-[#FFF5DF]/60 uppercase">
            {site.subtitle}
          </p>
          <p className="mt-4 max-w-xs text-[15px] leading-7 text-[#FFF5DF]/75">
            {site.description}
          </p>
        </div>

        <FooterColumn title="Jelajahi" links={footerExploreLinks} />
        <FooterColumn title="Kontak" links={buildFooterContactLinks(profile)} />

        <div>
          <h3 className="text-sm font-bold tracking-wide uppercase text-[#FFF5DF]/90">
            Mulai diskusi
          </h3>
          <p className="mt-4 text-[15px] leading-7 text-[#FFF5DF]/75">
            Ceritakan kebutuhan Anda, kami bantu arahkan.
          </p>
          <Link
            href={links.consultation}
            className="mt-4 inline-flex items-center gap-2 rounded-full border border-[#FFF5DF]/25 px-5 py-2.5 text-sm font-semibold text-[#FFF5DF] hover:bg-white/10"
          >
            Konsultasi Sekarang <span aria-hidden>→</span>
          </Link>
        </div>
      </div>
      <div className="border-t border-[#FFF5DF]/10">
        <div className="container-shell flex flex-col gap-2 py-5 text-[13px] text-[#FFF5DF]/55 sm:flex-row sm:items-center sm:justify-between">
          <span>© {new Date().getFullYear()} {site.name} by {site.parentBrand}. Hak cipta dilindungi.</span>
          <span className="flex flex-wrap items-center gap-4">
            <Link href={links.hub} className="hover:text-white">SUMBARHUB</Link>
            <Link href="/loker" className="hover:text-white">LokerSumbarHub</Link>
            <span>Bisa konsultasi dulu sebelum memesan.</span>
          </span>
        </div>
      </div>
    </footer>
  );
}
