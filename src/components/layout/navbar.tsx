"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Bell, BriefcaseBusiness, LayoutDashboard, LogOut, Menu, ShieldCheck, User, X } from "lucide-react";
import { HubLogo } from "@/components/brand/hub-logo";
import { useHeaderScroll } from "@/components/layout/use-header-scroll";
import { SiteThemeToggle } from "@/components/layout/site-theme-toggle";
import { useToast } from "@/components/ui/toast";
import { cn } from "@/lib/utils";

type SessionUser = { id: string; email: string; role: "job_seeker" | "employer" | "admin" };

const navItems = [
  { href: "/", label: "Beranda" },
  { href: "/loker", label: "Loker" },
  { href: "/tools", label: "Tools Karier" },
  { href: "/panduan", label: "Panduan" },
  { href: "/tugaskawan", label: "TugasKawan" },
  { href: "/tentang", label: "Tentang" },
  { href: "/kontak", label: "Kontak" },
];

const lokerPaths = [
  "/loker",
  "/lowongan",
  "/perusahaan",
  "/artikel",
  "/kategori",
  "/lokasi",
  "/dashboard",
  "/employer",
  "/admin",
  "/cv-builder",
  "/lapor",
  "/informasi",
  "/login",
  "/register",
  "/verifikasi-email",
];

function dashboardHref(role?: string) {
  if (role === "admin") return "/admin";
  if (role === "employer") return "/employer";
  return "/dashboard";
}

export function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const { toast } = useToast();
  const scrolled = useHeaderScroll();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [user, setUser] = useState<SessionUser | null>(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let active = true;
    fetch("/api/auth/me", { cache: "no-store" })
      .then((r) => r.json())
      .then((d) => {
        if (active) setUser(d.data?.user ?? null);
      })
      .catch(() => undefined);
    return () => {
      active = false;
    };
  }, [pathname]);

  useEffect(() => {
    setMobileOpen(false);
    setMenuOpen(false);
  }, [pathname]);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setMenuOpen(false);
        setMobileOpen(false);
      }
    };
    const onPointerDown = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setMenuOpen(false);
      }
    };
    document.addEventListener("keydown", onKeyDown);
    document.addEventListener("mousedown", onPointerDown);
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.removeEventListener("mousedown", onPointerDown);
    };
  }, []);

  async function handleLogout() {
    await fetch("/api/auth/logout", { method: "POST" });
    setUser(null);
    toast("Anda telah keluar.", "info");
    router.push("/");
    router.refresh();
  }

  const isActive = (href: string) => {
    if (href === "/loker") return lokerPaths.some((p) => pathname === p || pathname.startsWith(`${p}/`));
    if (href === "/") return pathname === "/";
    return pathname === href || pathname.startsWith(`${href}/`);
  };

  return (
    <header
      className={cn(
        "sticky top-0 z-50 border-b border-line bg-white/95 backdrop-blur-md transition-shadow duration-200",
        scrolled && "shadow-soft"
      )}
    >
      <div className="container-main flex h-[72px] items-center justify-between gap-4">
        <HubLogo />

        <nav className="hidden items-center gap-1 xl:flex" aria-label="Navigasi utama">
          {navItems.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              aria-current={isActive(item.href) ? "page" : undefined}
              className={cn(
                "rounded-lg px-3 py-2.5 text-[15px] font-semibold transition-colors",
                isActive(item.href) ? "bg-brand-soft text-brand-primary" : "text-ink-secondary hover:bg-surface-soft hover:text-brand-primary"
              )}
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="hidden items-center gap-2 xl:flex">
          {user ? (
            <div className="relative" ref={menuRef}>
              <button
                type="button"
                onClick={() => setMenuOpen((v) => !v)}
                className="inline-flex items-center gap-2 rounded-xl border border-line bg-white px-3 py-2 text-sm font-semibold text-ink transition hover:border-brand-primary"
                aria-expanded={menuOpen}
                aria-haspopup="menu"
                aria-controls="menu-akun"
              >
                <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-brand-soft text-brand-primary">
                  <User className="h-4 w-4" />
                </span>
                <span className="max-w-28 truncate">{user.email.split("@")[0]}</span>
              </button>
              {menuOpen && (
                <div id="menu-akun" role="menu" className="absolute right-0 mt-2 w-60 rounded-xl border border-line bg-white p-1.5 shadow-lift animate-fade-in">
                  <div className="border-b border-line px-3 py-2 text-xs text-ink-secondary">{user.email}</div>
                  <Link role="menuitem" href={dashboardHref(user.role)} className="flex items-center gap-2.5 rounded-lg px-3 py-2.5 text-sm font-medium text-ink hover:bg-surface-soft">
                    <LayoutDashboard className="h-4 w-4 text-brand-primary" /> Dashboard
                  </Link>
                  {user.role === "job_seeker" && (
                    <Link role="menuitem" href="/dashboard/notifikasi" className="flex items-center gap-2.5 rounded-lg px-3 py-2.5 text-sm font-medium text-ink hover:bg-surface-soft">
                      <Bell className="h-4 w-4 text-brand-primary" /> Notifikasi
                    </Link>
                  )}
                  {user.role === "admin" && (
                    <Link role="menuitem" href="/admin" className="flex items-center gap-2.5 rounded-lg px-3 py-2.5 text-sm font-medium text-ink hover:bg-surface-soft">
                      <ShieldCheck className="h-4 w-4 text-brand-primary" /> Panel Admin
                    </Link>
                  )}
                  <button role="menuitem" type="button" onClick={handleLogout} className="mt-1 flex w-full items-center gap-2.5 rounded-lg px-3 py-2.5 text-left text-sm font-medium text-danger hover:bg-[#FDECEE]">
                    <LogOut className="h-4 w-4" /> Keluar
                  </button>
                </div>
              )}
            </div>
          ) : (
            <>
              <Link href="/login" className="btn-ghost">Masuk</Link>
              <Link href="/register" className="btn-orange px-5 py-2.5">Daftar</Link>
            </>
          )}
        </div>

        <SiteThemeToggle />

        <button
          type="button"
          onClick={() => setMobileOpen((v) => !v)}
          className="inline-flex h-11 w-11 items-center justify-center rounded-xl border border-line text-brand-navy transition-colors hover:border-brand-primary hover:text-brand-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-primary xl:hidden"
          aria-label={mobileOpen ? "Tutup menu navigasi" : "Buka menu navigasi"}
          aria-expanded={mobileOpen}
          aria-controls="navigasi-seluler"
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {mobileOpen && (
        <nav id="navigasi-seluler" aria-label="Navigasi seluler" className="max-h-[calc(100dvh-72px)] overflow-y-auto border-t border-line bg-white xl:hidden">
          <div className="container-main flex flex-col gap-1 py-4">
            {navItems.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                aria-current={isActive(item.href) ? "page" : undefined}
                className={cn(
                  "rounded-xl px-3.5 py-3 text-sm font-semibold",
                  isActive(item.href) ? "bg-brand-soft text-brand-primary" : "text-ink-secondary"
                )}
              >
                {item.label}
              </Link>
            ))}
            <div className="mt-3 flex flex-col gap-2 border-t border-line pt-4">
              {user ? (
                <>
                  <Link href={dashboardHref(user.role)} className="btn-primary">
                    <BriefcaseBusiness className="h-4 w-4" /> Buka Dashboard
                  </Link>
                  <button type="button" onClick={handleLogout} className="btn-outline text-danger">
                    <LogOut className="h-4 w-4" /> Keluar
                  </button>
                </>
              ) : (
                <>
                  <Link href="/login" className="btn-outline">Masuk</Link>
                  <Link href="/register" className="btn-orange">Daftar Sekarang</Link>
                </>
              )}
            </div>
          </div>
        </nav>
      )}
    </header>
  );
}
