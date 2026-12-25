"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { links } from "@/tugaskawan/config/links";
import { buildNavItems, type NavItem, type NavLink } from "@/tugaskawan/config/navigation";
import type { SiteConfig } from "@/tugaskawan/config/site";
import { ThemeToggle } from "@/tugaskawan/components/layout/ThemeToggle";

function basePath(href: string): string {
  return href.split("#")[0];
}

function linkIsActive(link: NavLink, pathname: string): boolean {
  if (link.active === false) return false;
  if (link.href.startsWith("http")) return false;
  if (link.href.includes("#") && !link.matchPath) return false;
  const path = link.matchPath ? basePath(link.matchPath) : basePath(link.href);
  return path === "/" ? pathname === "/" : pathname.startsWith(path);
}

function itemIsActive(item: NavItem, pathname: string): boolean {
  if (linkIsActive(item, pathname)) return true;
  return (item.children || []).some((child) => linkIsActive(child, pathname));
}

function Chevron({ open }: { open: boolean }) {
  return (
    <svg
      className={`h-3.5 w-3.5 transition-transform ${open ? "rotate-180" : ""}`}
      viewBox="0 0 20 20"
      fill="none"
      aria-hidden="true"
    >
      <path
        d="M5 7.5l5 5 5-5"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function renderLink(link: NavLink, onNavigate: () => void, className: string) {
  if (link.href.startsWith("http")) {
    return (
      <a
        key={link.href}
        href={link.href}
        target="_blank"
        rel="noopener noreferrer"
        onClick={onNavigate}
        className={className}
      >
        {link.label}
      </a>
    );
  }
  return (
    <Link key={link.href} href={link.href} onClick={onNavigate} className={className}>
      {link.label}
    </Link>
  );
}

export function NavbarLinks({
  pathname,
  open,
  onNavigate,
  profile,
}: {
  pathname: string;
  open: boolean;
  onNavigate: () => void;
  profile: SiteConfig;
}) {
  const navItems = buildNavItems(profile);
  const [dropdown, setDropdown] = useState<string | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setDropdown(null);
    };
    const onClickOutside = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setDropdown(null);
      }
    };
    document.addEventListener("keydown", onKeyDown);
    document.addEventListener("mousedown", onClickOutside);
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.removeEventListener("mousedown", onClickOutside);
    };
  }, []);

  useEffect(() => {
    setDropdown(null);
  }, [pathname]);

  const toggle = (label: string) => setDropdown((prev) => (prev === label ? null : label));
  const closeAll = () => {
    setDropdown(null);
    onNavigate();
  };

  return (
    <div
      id="navigasi-tugaskawan"
      ref={containerRef}
      className={`${
        open ? "flex" : "hidden"
      } absolute left-0 top-[72px] max-h-[calc(100dvh-72px)] w-full flex-col gap-1 overflow-y-auto border-b border-[#d9cebb] bg-[#FFF5DF] p-5 shadow-lg lg:static lg:flex lg:w-auto lg:flex-row lg:items-center lg:gap-1 lg:border-0 lg:bg-transparent lg:p-0 lg:shadow-none lg:overflow-visible`}
    >
      {navItems.map((item) => {
        const active = itemIsActive(item, pathname);
        const hasChildren = Boolean(item.children?.length);
        const isOpen = dropdown === item.label;

        if (!hasChildren) {
          return (
            <Link
              key={item.label}
              href={item.href}
              onClick={closeAll}
              className={`rounded-lg px-3 py-2 text-[15px] font-medium transition hover:text-[#F27A35] ${
                active ? "text-[#F27A35]" : "text-brand-navy"
              }`}
            >
              {item.label}
            </Link>
          );
        }

        return (
          <div
            key={item.label}
            className="relative"
            onMouseEnter={() => setDropdown(item.label)}
            onMouseLeave={() => setDropdown(null)}
          >
            <button
              type="button"
              onClick={() => toggle(item.label)}
              aria-expanded={isOpen}
              aria-haspopup="true"
              className={`flex w-full items-center justify-between gap-1.5 rounded-lg px-3 py-2 text-left text-[15px] font-medium transition hover:text-[#F27A35] lg:w-auto ${
                active || isOpen ? "text-[#F27A35]" : "text-brand-navy"
              }`}
            >
              <span>{item.label}</span>
              <Chevron open={isOpen} />
            </button>

            <div
              className={`${
                isOpen ? "block" : "hidden"
              } mt-1 rounded-xl border border-[#d9cebb] bg-white/95 p-2 shadow-lg lg:absolute lg:left-0 lg:top-full lg:z-50 lg:mt-1 lg:min-w-[230px]`}
            >
              {(item.children || []).map((child) =>
                renderLink(
                  child,
                  closeAll,
                  `block rounded-lg px-3 py-2 text-[14px] font-medium text-brand-navy transition hover:bg-[#FFF5DF] hover:text-[#F27A35] ${
                    linkIsActive(child, pathname) ? "text-[#F27A35]" : ""
                  }`,
                ),
              )}
            </div>
          </div>
        );
      })}

      <div className="mt-2 flex justify-end px-3 lg:mt-0 lg:px-1">
        <ThemeToggle />
      </div>

      <Link
        href={links.consultation}
        onClick={closeAll}
        className="btn-primary mt-2 lg:ml-3 lg:mt-0 !py-2.5 !px-5"
      >
        Pesan Sekarang
      </Link>
    </div>
  );
}
