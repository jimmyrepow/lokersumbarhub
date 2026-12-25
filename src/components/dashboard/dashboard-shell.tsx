"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Bell, Bookmark, Briefcase, Building2, FileText, Flag, LayoutDashboard, LogOut, Menu, PlusCircle, ScrollText, Send, Settings, ShieldCheck, UserRound, Users, Wand2, X, type LucideIcon } from "lucide-react";
import { Logo } from "@/components/brand/logo";
import { useHeaderScroll } from "@/components/layout/use-header-scroll";
import { useToast } from "@/components/ui/toast";
import { cn } from "@/lib/utils";

export type NavIconName =
  | "dashboard"
  | "user"
  | "file"
  | "wand"
  | "bookmark"
  | "send"
  | "bell"
  | "settings"
  | "building"
  | "plus"
  | "briefcase"
  | "users"
  | "shield"
  | "flag"
  | "scroll";

export type NavItem = { href: string; label: string; icon: NavIconName };

const NAV_ICONS: Record<NavIconName, LucideIcon> = {
  dashboard: LayoutDashboard,
  user: UserRound,
  file: FileText,
  wand: Wand2,
  bookmark: Bookmark,
  send: Send,
  bell: Bell,
  settings: Settings,
  building: Building2,
  plus: PlusCircle,
  briefcase: Briefcase,
  users: Users,
  shield: ShieldCheck,
  flag: Flag,
  scroll: ScrollText,
};

export function DashboardShell({
  title,
  subtitle,
  nav,
  userEmail,
  children,
}: {
  title: string;
  subtitle: string;
  nav: NavItem[];
  userEmail: string;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const { toast } = useToast();
  const [open, setOpen] = useState(false);
  const scrolled = useHeaderScroll();

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, []);

  async function logout() {
    await fetch("/api/auth/logout", { method: "POST" });
    toast("Anda telah keluar.", "info");
    router.push("/");
    router.refresh();
  }

  const sidebar = (
    <div className="flex h-full flex-col">
      <div className="border-b border-line px-5 py-5">
        <Logo />
        <p className="mt-3 rounded-lg bg-brand-pale px-3 py-2 text-[11px] font-bold uppercase tracking-wider text-brand-primary">{title}</p>
      </div>
      <nav className="flex-1 space-y-1 overflow-y-auto p-3" aria-label="Navigasi dashboard">
        {nav.map(({ href, label, icon }) => {
          const Icon = NAV_ICONS[icon];
          const active = href === nav[0].href ? pathname === href : pathname.startsWith(href);
          return (
            <Link
              key={href}
              href={href}
              onClick={() => setOpen(false)}
              className={cn(
                "flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-semibold transition",
                active ? "bg-brand-soft text-brand-primary" : "text-ink-secondary hover:bg-surface-soft hover:text-brand-navy"
              )}
            >
              <Icon className="h-[18px] w-[18px]" /> {label}
            </Link>
          );
        })}
      </nav>
      <div className="border-t border-line p-3">
        <div className="mb-2 truncate px-2 text-xs text-ink-secondary">{userEmail}</div>
        <div className="flex gap-1.5">
          <Link href="/" className="btn-ghost flex-1 py-2 text-xs">Situs</Link>
          <button onClick={logout} className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl px-3 py-2 text-xs font-semibold text-danger hover:bg-[#FDECEE]">
            <LogOut className="h-4 w-4" /> Keluar
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-surface-soft">
      <div className={cn("sticky top-0 z-40 flex items-center justify-between border-b border-line bg-white/95 px-4 py-3 backdrop-blur-md transition-shadow lg:hidden", scrolled && "shadow-soft")}>
        <Logo compact />
        <div className="flex items-center gap-3">
          <span className="text-xs font-bold text-brand-primary">{title}</span>
          <button onClick={() => setOpen(true)} className="rounded-lg border border-line p-2 text-brand-navy" aria-label="Buka menu dashboard"><Menu className="h-5 w-5" /></button>
        </div>
      </div>

      <aside className="fixed inset-y-0 left-0 hidden w-64 border-r border-line bg-white lg:block">{sidebar}</aside>

      {open && (
        <div className="fixed inset-0 z-[80] flex lg:hidden" role="dialog" aria-modal="true" aria-label="Menu navigasi dashboard">
          <div className="absolute inset-0 bg-brand-navy/50" onClick={() => setOpen(false)} />
          <div className="relative h-full w-72 bg-white shadow-search">
            <button onClick={() => setOpen(false)} className="absolute right-3 top-4 rounded-lg p-1.5 text-ink-secondary" aria-label="Tutup menu"><X className="h-5 w-5" /></button>
            {sidebar}
          </div>
        </div>
      )}

      <div className="lg:pl-64">
        <div className="border-b border-line bg-white px-4 py-5 sm:px-8">
          <h1 className="font-heading text-xl font-extrabold text-brand-navy sm:text-2xl">{title}</h1>
          <p className="mt-0.5 text-xs text-ink-secondary sm:text-sm">{subtitle}</p>
        </div>
        <div id="konten-utama" className="container-main max-w-6xl px-4 py-7 sm:px-8">{children}</div>
      </div>
    </div>
  );
}
