import Image from "next/image";
import { brandImages } from "@/tugaskawan/config/images";

export function HeroPreview() {
  return (
    <div className="relative mx-auto w-full max-w-[560px]">
      <div className="card tk-illus-frame overflow-hidden">
        <Image
          src={brandImages.hero}
          alt="Ilustrasi ruang kerja digital TugasKawan"
          width={900}
          height={600}
          priority
          sizes="(max-width: 1024px) 100vw, 560px"
          className="h-auto w-full"
        />
      </div>
    </div>
  );
}
