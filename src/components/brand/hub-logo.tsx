import Link from "next/link";
import { cn } from "@/lib/utils";
import { LogoMark } from "@/components/brand/logo";

type HubLogoProps = {
  className?: string;
  light?: boolean;
  href?: string;
};

export function HubLogo({ className, light = false, href = "/" }: HubLogoProps) {
  const content = (
    <span className={cn("inline-flex items-center gap-2.5", className)}>
      <LogoMark className="h-9 w-9 sm:h-10 sm:w-10" />
      <span className="flex flex-col leading-none">
        <span className={cn("font-heading text-[18px] font-extrabold tracking-tight sm:text-[20px]", light ? "text-white" : "text-brand-navy")}>
          SUMBAR<span className="text-brand-primary">HUB</span>
        </span>
        <span className={cn("mt-1 text-[9px] font-semibold uppercase tracking-[0.16em]", light ? "text-brand-light/80" : "text-ink-secondary")}>
          One Hub · Two Solutions
        </span>
      </span>
    </span>
  );

  if (!href) return content;
  return (
    <Link href={href} className="shrink-0 rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-primary">
      {content}
    </Link>
  );
}
