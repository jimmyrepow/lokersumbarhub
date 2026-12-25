import Image from "next/image";
import Link from "next/link";
import { links } from "@/tugaskawan/config/links";
import type { PortfolioItem } from "@/tugaskawan/types/content";

export function PortfolioCard({
  item,
  onOpen,
}: {
  item: PortfolioItem;
  onOpen?: (item: PortfolioItem) => void;
}) {
  return (
    <article className="card group overflow-hidden transition hover:-translate-y-1 hover:shadow-soft">
      <div className="relative aspect-[16/10] overflow-hidden bg-[#efe6d4]">
        <Image
          src={item.image}
          alt={item.alt}
          fill
          className="object-cover transition duration-500 group-hover:scale-[1.02]"
          sizes="(max-width:768px) 100vw, 33vw"
        />
        <span className="absolute left-3 top-3 rounded-full bg-white/90 px-3 py-1 text-[10px] font-bold tracking-wider text-brand-navy uppercase">
          Demo Project
        </span>
      </div>
      <div className="p-5">
        <p className="text-[11px] font-bold tracking-[0.14em] text-[#c45516] uppercase">
          {item.categoryLabel}
        </p>
        <h3 className="mt-2 font-display text-xl font-bold text-brand-navy">{item.title}</h3>
        <p className="mt-2 text-[14px] leading-7 text-[#556277]">{item.desc}</p>
        {onOpen ? (
          <button
            onClick={() => onOpen(item)}
            className="mt-4 text-sm font-bold text-[#c45516] hover:underline"
          >
            Lihat Detail →
          </button>
        ) : (
          <Link href={links.portfolio} className="mt-4 inline-block text-sm font-bold text-[#c45516] hover:underline">
            Lihat Portfolio →
          </Link>
        )}
      </div>
    </article>
  );
}
