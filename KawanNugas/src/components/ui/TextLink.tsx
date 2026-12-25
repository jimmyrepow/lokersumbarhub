import Link from "next/link";

export function TextLink({
  href,
  children,
  className = "",
}: {
  href: string;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <Link
      href={href}
      className={`inline-flex items-center gap-2 text-sm font-bold text-[#c45516] hover:gap-3 transition-all ${className}`.trim()}
    >
      {children} <span aria-hidden>→</span>
    </Link>
  );
}
