import Link from "next/link";
import { heroHighlights } from "@/tugaskawan/data/home";
import { links } from "@/tugaskawan/config/links";

export function HeroContent() {
  return (
    <div>
      <p className="section-label">Pendampingan akademik dan layanan kreatif</p>
      <h1 className="mt-4 font-display text-4xl font-bold leading-tight text-brand-navy sm:text-5xl lg:text-[54px]">
        Butuh bantuan untuk tugas atau proyek?
      </h1>
      <p className="mt-5 max-w-xl text-base leading-7 text-[#425168] sm:text-lg">
        Ceritakan kebutuhan Anda. Kami bantu menjelaskan pilihan layanan, cakupan pekerjaan, dan langkah berikutnya sebelum mulai.
      </p>
      <div className="mt-8 flex flex-wrap gap-3">
        <Link href={links.consultation} className="btn-primary">
          Konsultasi dulu <span aria-hidden>→</span>
        </Link>
        <Link href={links.services} className="btn-outline">
          Lihat Layanan
        </Link>
      </div>
      <div className="mt-7 flex flex-wrap items-center gap-x-6 gap-y-3 text-sm text-[#5f6b7a]">
        <p className="flex items-center gap-2">
          <span className="inline-block h-2 w-2 rounded-full bg-success" /> Tidak harus langsung memesan.
        </p>
        <p className="flex items-center gap-2">
          <span className="inline-block h-2 w-2 rounded-full bg-brand-primary" /> Melayani Padang dan Sumatera Barat.
        </p>
      </div>
      <div className="mt-8 grid max-w-md grid-cols-3 gap-4 border-t border-line pt-5">
        {heroHighlights.map((highlight) => (
          <div key={highlight.value}>
            <p className="font-display text-2xl font-bold text-brand-navy">{highlight.key}</p>
            <p className="mt-1 text-sm leading-5 text-[#6a7687]">{highlight.value}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
