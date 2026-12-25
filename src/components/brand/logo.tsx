import Image from "next/image";
import Link from "next/link";
import { cn } from "@/lib/utils";

type LogoProps = {
  className?: string;
  light?: boolean;
  compact?: boolean;
  href?: string;
};

export function LogoMark({ className }: { className?: string }) {
  return (
    <Image
      src="/logo.webp"
      alt="SUMBARHUB"
      width={48}
      height={48}
      className={cn("h-10 w-10 shrink-0 object-contain", className)}
      priority
    />
  );
}

export function Logo({ className, light = false, compact = false, href = "/" }: LogoProps) {
  const content = (
    <span className={cn("inline-flex items-center gap-2.5", className)}>
      <LogoMark className="h-10 w-10" />
      {!compact && (
        <span className="flex flex-col leading-none">
          <span
            className={cn(
              "font-heading text-[17px] font-extrabold tracking-tight sm:text-[19px]",
              light ? "text-white" : "text-brand-navy"
            )}
          >
            Loker<span className="text-brand-primary">Sumbar</span>
            <span className="text-brand-orange">Hub</span>
          </span>
          <span
            className={cn(
              "mt-1 text-[10px] font-semibold uppercase tracking-[0.14em]",
              light ? "text-brand-light" : "text-ink-secondary"
            )}
          >
            Temukan Peluang, Bangun Karier
          </span>
        </span>
      )}
    </span>
  );

  if (!href) return content;
  return (
    <Link href={href} className="shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-primary rounded-xl">
      {content}
    </Link>
  );
}
