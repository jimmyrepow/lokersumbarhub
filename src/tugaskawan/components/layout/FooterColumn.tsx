import Link from "next/link";
import type { NavLink } from "@/tugaskawan/config/navigation";

export function FooterColumn({ title, links }: { title: string; links: NavLink[] }) {
  return (
    <div>
      <h3 className="text-base font-semibold text-[#FFF5DF]/90">{title}</h3>
      <ul className="mt-4 space-y-2.5 text-[15px] text-[#FFF5DF]/75">
        {links.map((link) => (
          <li key={link.href}>
            {link.href.startsWith("http") ? (
              <a
                href={link.href}
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-white"
              >
                {link.label}
              </a>
            ) : (
              <Link href={link.href} className="hover:text-white">
                {link.label}
              </Link>
            )}
          </li>
        ))}
      </ul>
    </div>
  );
}
