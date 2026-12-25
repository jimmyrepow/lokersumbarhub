"use client";

import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { useHeaderScroll } from "@/components/layout/use-header-scroll";
import { NavbarBrand } from "@/tugaskawan/components/layout/NavbarBrand";
import { NavbarLinks } from "@/tugaskawan/components/layout/NavbarLinks";
import { NavbarMenuButton } from "@/tugaskawan/components/layout/NavbarMenuButton";
import { ThemeToggle } from "@/tugaskawan/components/layout/ThemeToggle";
import type { SiteConfig } from "@/tugaskawan/config/site";
import { cn } from "@/lib/utils";

export function Navbar({ profile }: { profile: SiteConfig }) {
  const pathname = usePathname();
  const scrolled = useHeaderScroll();
  const [open, setOpen] = useState(false);
  const closeMenu = () => setOpen(false);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") closeMenu();
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, []);

  return (
    <header
      className={cn(
        "sticky top-0 z-50 border-b border-line bg-white/95 backdrop-blur-md transition-shadow duration-200",
        scrolled && "shadow-sm"
      )}
    >
      <nav className="container-shell flex h-[72px] items-center justify-between gap-4" aria-label="Navigasi TugasKawan">
        <NavbarBrand />
        <NavbarLinks pathname={pathname} open={open} onNavigate={closeMenu} profile={profile} />
        <div className="flex shrink-0 items-center gap-2">
          <ThemeToggle />
          <NavbarMenuButton open={open} onToggle={() => setOpen((value) => !value)} />
        </div>
      </nav>
    </header>
  );
}
