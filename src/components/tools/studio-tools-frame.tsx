"use client";

import Link from "next/link";
import { Toaster } from "@/components/studio-tools/ui/toaster";
import { STUDIO_TOOL_CATEGORIES } from "@/lib/studio-tools";

export function StudioToolsFrame({ children }: { children: React.ReactNode }) {
  return (
    <div className="studio-tools-theme">
      <nav aria-label="Kategori tools" className="border-b border-line bg-white">
        <div className="container-main">
          <div className="no-scrollbar -mx-4 flex items-center gap-2 overflow-x-auto px-4 py-3 sm:mx-0 sm:flex-wrap sm:gap-x-5 sm:gap-y-2 sm:overflow-visible sm:px-0">
            <Link href="/tools" className="shrink-0 rounded-lg bg-brand-soft px-3 py-1.5 text-xs font-bold text-brand-navy sm:mr-2 sm:bg-transparent sm:px-0 sm:py-0 sm:text-sm">
              <span className="sm:hidden">Semua</span>
              <span className="hidden sm:inline">Tools</span>
            </Link>
            {STUDIO_TOOL_CATEGORIES.map((category) => (
              <Link
                key={category.slug}
                href={`/tools/${category.slug}`}
                className="shrink-0 rounded-lg px-2.5 py-1.5 text-xs font-semibold text-ink-secondary transition hover:bg-brand-soft hover:text-brand-primary sm:rounded-none sm:px-0 sm:py-0"
              >
                {category.slug === "gambar" ? <><span className="sm:hidden">Gambar</span><span className="hidden sm:inline">{category.title}</span></> : category.title}
              </Link>
            ))}
          </div>
        </div>
      </nav>
      {children}
      <Toaster />
    </div>
  );
}
