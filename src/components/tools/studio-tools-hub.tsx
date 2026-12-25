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
    <section className="container-main py-10 sm:py-14">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <span className="inline-flex items-center gap-2 rounded-full bg-brand-soft px-3 py-1.5 text-xs font-bold text-brand-primary">
            <Wrench className="h-3.5 w-3.5" />
            Tools Kreatif & Produktivitas
          </span>
          <h2 className="mt-4 font-heading text-2xl font-extrabold text-brand-navy sm:text-3xl">
            {currentCategory ? currentCategory.title : "Jelajahi semua tools"}
          </h2>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-ink-secondary">
            {currentCategory?.description ??
              "Kumpulan editor gambar, alat audio, utilitas developer, generator, dan kalkulator yang bisa digunakan di website ini."}
          </p>
        </div>
        <label className="relative block w-full sm:max-w-sm">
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
        <div className="mt-7 grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
          {STUDIO_TOOL_CATEGORIES.map((item) => {
            const count = STUDIO_TOOLS.filter((tool) => tool.category === item.slug).length;
            return (
              <Link
                key={item.slug}
                href={`/tools/${item.slug}`}
                className="card-base group flex min-h-28 flex-col justify-between p-4 transition hover:border-brand-primary"
              >
                <span className="text-sm font-bold text-brand-navy">{item.title}</span>
                <span className="mt-2 flex items-center justify-between text-xs text-ink-secondary">
                  {item.slug === "ai" ? "Butuh layanan AI" : `${count} tools`}
                  <ArrowRight className="h-3.5 w-3.5 text-brand-primary transition group-hover:translate-x-1" />
                </span>
              </Link>
            );
          })}
        </div>
      )}

      {category === "ai" ? (
        <div className="card-base mt-8 max-w-3xl p-6 sm:p-8">
          <h3 className="font-heading text-lg font-bold text-brand-navy">
            Layanan AI belum tersedia di aplikasi utama
          </h3>
          <p className="mt-2 text-sm leading-relaxed text-ink-secondary">
            Beberapa tool AI di studio terpisah membutuhkan backend model dan kredensial server.
            Karena layanan tersebut belum terkonfigurasi di website ini, tool AI tidak ditampilkan
            sebagai fitur yang seolah-olah siap digunakan.
          </p>
          <Link href="/tools" className="btn-outline mt-5">
            Kembali ke semua tools
          </Link>
        </div>
      ) : (
        <div className="mt-7 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {tools.map((tool) => (
            <Link
              key={tool.slug}
              href={tool.href}
              className="card-base group flex min-h-36 flex-col p-5 transition hover:border-brand-primary hover:shadow-lift"
            >
              <span className="text-sm font-bold text-brand-navy">{tool.title}</span>
              <span className="mt-2 flex-1 text-sm leading-relaxed text-ink-secondary">
                {tool.description}
              </span>
              <span className="mt-4 inline-flex items-center gap-2 text-xs font-bold text-brand-primary">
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
