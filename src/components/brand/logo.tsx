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
    <svg
      viewBox="0 0 48 48"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={cn("h-10 w-10 shrink-0", className)}
      aria-hidden="true"
    >
      <rect width="48" height="48" rx="13" fill="#1255A0" />
      <path
        d="M8 25.5C13.2 23.9 16.3 20.1 19.4 15.8C21.2 13.2 22.7 11.5 24 11.5C25.3 11.5 26.8 13.2 28.6 15.8C31.7 20.1 34.8 23.9 40 25.5L36.9 28C32.5 26.9 29.1 25.2 26.5 22.9V33.5H21.5V22.9C18.9 25.2 15.5 26.9 11.1 28L8 25.5Z"
        fill="#FFFFFF"
      />
      <path
        d="M21.5 33.5H26.5V36H21.5V33.5Z"
        fill="#B7D9F5"
      />
      <path
        d="M18 36H30"
        stroke="#F69A0B"
        strokeWidth="2.6"
        strokeLinecap="round"
      />
      <circle cx="37.5" cy="13" r="3.2" fill="#F69A0B" />
    </svg>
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
