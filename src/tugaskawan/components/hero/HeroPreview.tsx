import Image from "next/image";
import { brandImages } from "@/tugaskawan/config/images";
import { HeroFloatingBadge } from "@/tugaskawan/components/hero/HeroFloatingBadge";

export function HeroPreview() {
  return (
    <div className="relative mx-auto w-full max-w-[560px]">
      <div className="card jf-enter overflow-hidden shadow-lift ring-1 ring-black/[0.03]">
        <Image
          src={brandImages.hero}
          alt="Ilustrasi workspace digital dan progres project TugasKawan"
          width={1120}
          height={630}
          priority
          sizes="(max-width: 1024px) 100vw, 560px"
          className="h-auto w-full"
        />
      </div>
      <HeroFloatingBadge label="Dokumen" title="Formatting rapi" position="left" />
      <HeroFloatingBadge label="Multimedia" title="Editing video" position="right" />
    </div>
  );
}
