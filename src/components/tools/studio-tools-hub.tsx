"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowRight, Search, Wrench } from "lucide-react";
import {
  STUDIO_TOOL_CATEGORIES,
  STUDIO_TOOLS,
  type StudioToolCategorySlug,
} from "@/lib/studio-tools";

type StudioToolsHubProps = {
  category?: StudioToolCategorySlug;
};

export function StudioToolsHub({ category }: StudioToolsHubProps) {
  const [query, setQuery] = useState("");
  const currentCategory = STUDIO_TOOL_CATEGORIES.find((item) => item.slug === category);
  const tools = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();
    return STUDIO_TOOLS.filter((tool) => {
      const matchesCategory = !category || tool.category === category;
      const matchesQuery =
        !normalizedQuery ||
        `${tool.title} ${tool.description}`.toLowerCase().includes(normalizedQuery);
      return matchesCategory && matchesQuery;
    });
  }, [category, query]);

  return (
    <section className="container-main py-8 sm:py-10 lg:py-14">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="min-w-0">
          <span className="inline-flex items-center gap-2 rounded-full bg-brand-soft px-3 py-1.5 text-xs font-bold text-brand-primary">
            <Wrench className="h-3.5 w-3.5" />
            <span className="sm:hidden">Tools Kreatif</span>
            <span className="hidden sm:inline">Tools Kreatif & Produktivitas</span>
          </span>
          <h2 className="mt-4 font-heading text-xl font-extrabold text-brand-navy sm:text-3xl">
            {currentCategory ? currentCategory.title : <><span className="sm:hidden">Semua tools</span><span className="hidden sm:inline">Jelajahi semua tools</span></>}
          </h2>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-ink-secondary">
            <span className="sm:hidden">
              {currentCategory ? currentCategory.mobileDescription : "Editor gambar, audio, developer, dan utilitas. Gratis di browser."}
            </span>
            <span className="hidden sm:inline">
              {currentCategory?.description ?? "Kumpulan editor gambar, alat audio, utilitas developer, generator, dan kalkulator yang bisa digunakan di website ini."}
            </span>
          </p>
        </div>
        <label className="relative block w-full shrink-0 sm:max-w-xs lg:max-w-sm">
          <Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-muted" />
          <input
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Cari tools..."
            aria-label="Cari tools kreatif"
            className="input-base pl-10"
          />
        </label>
      </div>

      {!category && (
        <div className="mt-6 grid grid-cols-2 gap-2.5 sm:mt-7 sm:gap-3 lg:grid-cols-5">
          {STUDIO_TOOL_CATEGORIES.map((item) => {
            const count = STUDIO_TOOLS.filter((tool) => tool.category === item.slug).length;
            return (
              <Link
                key={item.slug}
                href={`/tools/${item.slug}`}
                className={`card-base group flex min-h-[88px] flex-col justify-between p-3.5 transition hover:border-brand-primary sm:min-h-28 sm:p-4 ${item.slug === "ai" ? "col-span-2 lg:col-span-1" : ""}`}
              >
                <span className="text-sm font-bold leading-snug text-brand-navy">{item.title}</span>
                <span className="mt-2 flex items-center justify-between gap-2 text-[11px] text-ink-secondary sm:text-xs">
                  {item.slug === "ai" ? "Butuh layanan AI" : `${count} tools`}
                  <ArrowRight className="h-3.5 w-3.5 shrink-0 text-brand-primary transition group-hover:translate-x-1" />
                </span>
              </Link>
            );
          })}
        </div>
      )}

      {category === "ai" ? (
        <div className="card-base mt-6 max-w-3xl p-5 sm:mt-8 sm:p-8">
          <h3 className="font-heading text-base font-bold text-brand-navy sm:text-lg">
            <span className="sm:hidden">AI belum tersedia</span>
            <span className="hidden sm:inline">Layanan AI belum tersedia di aplikasi utama</span>
          </h3>
          <p className="mt-2 text-sm leading-relaxed text-ink-secondary">
            <span className="sm:hidden">Tool AI butuh server/model yang belum dikonfigurasi, jadi belum bisa dipakai di sini.</span>
            <span className="hidden sm:inline">Beberapa tool AI di studio terpisah membutuhkan backend model dan kredensial server. Karena layanan tersebut belum terkonfigurasi di website ini, tool AI tidak ditampilkan sebagai fitur yang seolah-olah siap digunakan.</span>
          </p>
          <Link href="/tools" className="btn-outline mt-5 w-full justify-center sm:w-auto">
            Kembali ke semua tools
          </Link>
        </div>
      ) : (
        <div className="mt-6 grid gap-2.5 sm:mt-7 sm:grid-cols-2 sm:gap-3 lg:grid-cols-3">
          {tools.map((tool) => (
            <Link
              key={tool.slug}
              href={tool.href}
              className="card-base group flex min-h-0 flex-col p-4 transition hover:border-brand-primary hover:shadow-lift sm:min-h-36 sm:p-5"
            >
              <span className="flex items-start justify-between gap-3">
                <span className="text-sm font-bold leading-snug text-brand-navy">{tool.title}</span>
                <ArrowRight className="mt-0.5 h-4 w-4 shrink-0 text-brand-primary/70 transition group-hover:translate-x-0.5 sm:hidden" />
              </span>
              <span className="mt-1.5 flex-1 text-[13px] leading-relaxed text-ink-secondary sm:mt-2 sm:text-sm sm:line-clamp-none line-clamp-2">
                {tool.description}
              </span>
              <span className="mt-3 hidden items-center gap-2 text-xs font-bold text-brand-primary sm:mt-4 sm:inline-flex">
                Buka tool
                <ArrowRight className="h-3.5 w-3.5 transition group-hover:translate-x-1" />
              </span>
            </Link>
          ))}
          {tools.length === 0 && (
            <p className="col-span-full rounded-xl border border-dashed border-line p-8 text-center text-sm text-ink-secondary">
              Tidak ada tools yang cocok dengan pencarian.
            </p>
          )}
        </div>
      )}
    </section>
  );
}
