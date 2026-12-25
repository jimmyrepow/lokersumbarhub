import Image from "next/image";
import Link from "next/link";
import { links } from "@/tugaskawan/config/links";
import { CheckIcon } from "@/tugaskawan/components/ui/icons";
import type { PortfolioItem } from "@/tugaskawan/types/content";

export function PortfolioModal({
  item,
  onClose,
}: {
  item: PortfolioItem;
  onClose: () => void;
}) {
  return (
    <div
      className="fixed inset-0 z-[80] flex items-center justify-center bg-[#0d1b32]/55 p-4"
      role="dialog"
      aria-modal="true"
      onClick={onClose}
    >
      <div
        className="max-h-[90vh] w-full max-w-2xl overflow-auto rounded-2xl bg-[#FFF9EE] p-6 shadow-lift"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-[11px] font-bold tracking-[0.14em] text-[#c45516] uppercase">
              {item.categoryLabel}
            </p>
            <h2 className="mt-1 font-display text-2xl font-bold text-brand-navy">{item.title}</h2>
          </div>
          <button
            onClick={onClose}
            className="rounded-lg border border-[#d9cebb] px-3 py-1.5 text-sm text-brand-navy hover:bg-white"
          >
            Tutup
          </button>
        </div>
        <div className="relative mt-4 aspect-[16/10] overflow-hidden rounded-xl bg-[#efe6d4]">
          <Image src={item.image} alt={item.alt} fill className="object-cover" />
        </div>
        <p className="mt-4 text-[15px] leading-7 text-[#556277]">{item.desc}</p>
        <ul className="mt-4 space-y-2">
          {item.points.map((point) => (
            <li key={point} className="flex items-start gap-2 text-[14px] text-[#425168]">
              <CheckIcon className="mt-0.5 h-4 w-4 flex-none text-[#F27A35]" />
              {point}
            </li>
          ))}
        </ul>
        <Link href={links.consultation} className="btn-primary mt-6">
          Buat yang Serupa →
        </Link>
      </div>
    </div>
  );
}
