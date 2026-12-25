"use client";

import Link from "next/link";
import { Toaster } from "@/components/studio-tools/ui/toaster";
import { STUDIO_TOOL_CATEGORIES } from "@/lib/studio-tools";

export function StudioToolsFrame({ children }: { children: React.ReactNode }) {
  return (
    <div className="studio-tools-theme">
      <nav aria-label="Kategori tools" className="border-b border-line bg-white">
        <div className="container-main flex flex-wrap items-center gap-x-5 gap-y-2 py-3">
          <Link href="/tools" className="mr-2 text-sm font-bold text-brand-navy">
            Tools
          </Link>
          {STUDIO_TOOL_CATEGORIES.map((category) => (
            <Link
              key={category.slug}
              href={`/tools/${category.slug}`}
              className="text-xs font-semibold text-ink-secondary transition hover:text-brand-primary"
            >
              {category.title}
            </Link>
          ))}
        </div>
      </nav>
      {children}
      <Toaster />
    </div>
  );
}
