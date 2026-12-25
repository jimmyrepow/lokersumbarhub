import Link from "next/link";
import { heroHighlights } from "@/tugaskawan/data/home";
import { links } from "@/tugaskawan/config/links";

export function HeroContent() {
  return (
    <div>
      <p className="section-label">Layanan Kreatif &amp; Akademik</p>
      <h1 className="mt-5 font-display text-4xl font-bold leading-[1.08] tracking-[-0.02em] text-brand-navy sm:text-5xl lg:text-[58px]">
        Tugas beres,<br />
        <span className="text-[#d9651f] italic">project tuntas.</span>
      </h1>
      <p className="mt-6 max-w-xl text-[17px] leading-8 text-[#425168]">
        Satu tempat untuk bantuan akademik, website, olah data, dokumen, desain, dan multimedia.
        Jelaskan kebutuhan Anda, kami bantu susun langkahnya dengan jelas.
      </p>
      <div className="mt-8 flex flex-wrap gap-3">
        <Link href={links.consultation} className="btn-primary">
          Konsultasi Sekarang <span aria-hidden>→</span>
        </Link>
        <Link href={links.services} className="btn-outline">
          Lihat Layanan
        </Link>
      </div>
      <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-3 text-sm text-[#5f6b7a]">
        <p className="flex items-center gap-2">
          <span className="inline-block h-2 w-2 rounded-full bg-[#4aa86a]" /> Bisa konsultasi dulu sebelum memesan.
        </p>
        <p className="flex items-center gap-2">
          <span className="inline-block h-2 w-2 rounded-full bg-[#F27A35]" /> Respon via WA / Instagram.
        </p>
      </div>
      <div className="mt-10 grid max-w-md grid-cols-3 gap-4 border-t border-[#dccfb5] pt-6">
        {heroHighlights.map((highlight) => (
          <div key={highlight.value}>
            <p className="font-display text-2xl font-bold text-brand-navy">{highlight.key}</p>
            <p className="mt-1 text-[12px] leading-5 text-[#6a7687]">{highlight.value}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
