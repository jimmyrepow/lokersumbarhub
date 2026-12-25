import Image from "next/image";
import Link from "next/link";
import { brandImages } from "@/tugaskawan/config/images";
import { links } from "@/tugaskawan/config/links";
import { site } from "@/tugaskawan/config/site";

export function NavbarBrand() {
  return (
    <Link href={links.home} className="flex items-center gap-2.5 leading-none" aria-label={`${site.name} Beranda`}>
      <Image
        src={brandImages.logo}
        alt=""
        width={36}
        height={36}
        priority
        className="h-9 w-9 flex-none object-contain"
      />
      <span className="flex flex-col">
        <span className="font-display text-[22px] font-bold tracking-tight text-brand-navy">
          {site.name}
          <span className="text-[#F27A35]">.</span>
        </span>
        <span className="mt-1 text-[10px] font-semibold tracking-[0.16em] text-[#6a7687] uppercase">
          by {site.parentBrand}
        </span>
      </span>
    </Link>
  );
}
