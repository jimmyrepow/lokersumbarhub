import Image from "next/image";
import Link from "next/link";
import { links } from "@/tugaskawan/config/links";
import { serviceIconImages } from "@/tugaskawan/config/images";
import { CheckIcon } from "@/tugaskawan/components/ui/icons";
import type { ServiceItem } from "@/tugaskawan/types/content";

export function ServiceCard({
  service,
  compact = false,
}: {
  service: ServiceItem;
  compact?: boolean;
}) {
  return (
    <article
      id={`service-${service.slug}`}
      className={`card group flex h-full flex-col p-6 transition hover:-translate-y-1 hover:shadow-soft ${
        !compact && service.wide ? "sm:col-span-2 lg:col-span-2" : ""
      }`}
    >
      <div className="flex items-start justify-between gap-3">
        <Image
          src={serviceIconImages[service.slug]}
          alt=""
          width={48}
          height={48}
          loading="lazy"
          className="h-12 w-12 flex-none object-contain"
        />
        <span className="font-display text-sm font-bold text-[#c9bca5]">{service.num}</span>
      </div>
      <h3 className="mt-5 font-display text-[22px] font-bold leading-tight text-brand-navy">
        {service.title}
      </h3>
      <p className="mt-2 text-[15px] leading-7 text-[#556277]">
        {compact ? service.short : service.desc}
      </p>
      <ul className="mt-4 flex-1 space-y-2.5">
        {(compact ? service.items.slice(0, 3) : service.items).map((item) => (
          <li key={item} className="flex items-start gap-2.5 text-[14px] text-[#425168]">
            <CheckIcon className="mt-0.5 h-4 w-4 flex-none text-[#F27A35]" />
            <span>{item}</span>
          </li>
        ))}
      </ul>
      <Link
        href={links.consultation}
        className="mt-6 inline-flex items-center gap-2 text-sm font-bold text-[#c45516] hover:gap-3 transition-all"
      >
        {service.cta} <span aria-hidden>→</span>
      </Link>
    </article>
  );
}
