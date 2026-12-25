"use client";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { NavbarBrand } from "@/tugaskawan/components/layout/NavbarBrand";
import { NavbarLinks } from "@/tugaskawan/components/layout/NavbarLinks";
import { NavbarMenuButton } from "@/tugaskawan/components/layout/NavbarMenuButton";
import type { SiteConfig } from "@/tugaskawan/config/site";

export function Navbar({ profile }: { profile: SiteConfig }) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const closeMenu = () => setOpen(false);

  return (
    <header className="sticky top-0 z-50 border-b border-[#d9cebb]/70 bg-[#FFF5DF]/90 backdrop-blur-md">
      <nav className="container-shell flex h-[72px] items-center justify-between gap-4">
        <NavbarBrand />
        <NavbarMenuButton open={open} onToggle={() => setOpen(!open)} />
        <NavbarLinks pathname={pathname} open={open} onNavigate={closeMenu} profile={profile} />
      </nav>
    </header>
  );
}
