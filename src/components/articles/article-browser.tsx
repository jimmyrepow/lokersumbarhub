"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowRight, Clock, FileText, Search } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { EmptyState } from "@/components/ui/empty-state";
import type { Article, ArticleCategory } from "@/lib/types";
import { formatShortDate } from "@/lib/utils";

export function ArticleBrowser({ articles, categories }: { articles: Article[]; categories: ArticleCategory[] }) {
  const [q, setQ] = useState("");
  const [cat, setCat] = useState("");

  const filtered = useMemo(() => {
    return articles.filter((a) => {
      if (cat && a.categoryId !== cat) return false;
      if (q.trim()) {
        const text = `${a.title} ${a.excerpt}`.toLowerCase();
        return text.includes(q.trim().toLowerCase());
      }
      return true;
    });
  }, [articles, cat, q]);

  return (
    <div>
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap gap-2">
          <button onClick={() => setCat("")} className={`rounded-xl px-3.5 py-2 text-xs font-semibold transition ${cat === "" ? "bg-brand-primary text-white" : "border border-line bg-white text-ink-secondary hover:border-brand-primary"}`}>
            Semua
          </button>
          {categories.map((c) => (
            <button key={c.id} onClick={() => setCat(c.id)} className={`rounded-xl px-3.5 py-2 text-xs font-semibold transition ${cat === c.id ? "bg-brand-primary text-white" : "border border-line bg-white text-ink-secondary hover:border-brand-primary"}`}>
              {c.name}
            </button>
          ))}
        </div>
        <div className="relative w-full sm:w-72">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-muted" />
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Cari artikel…" aria-label="Cari artikel" className="input-base py-2.5 pl-9" />
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="mt-8"><EmptyState title="Artikel tidak ditemukan" description="Coba kata kunci atau kategori lain." actionLabel="Reset pencarian" onAction={() => { setQ(""); setCat(""); }} /></div>
      ) : (
        <div className="mt-7 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {filtered.map((article) => (
            <Link key={article.id} href={`/artikel/${article.slug}`} className="card-base group flex flex-col overflow-hidden transition-all hover:-translate-y-0.5 hover:shadow-lift">
              <div className="flex h-36 items-center justify-center" style={{ backgroundColor: article.coverColor }}>
                <FileText className="h-10 w-10 text-white/40" />
              </div>
              <div className="flex flex-1 flex-col p-5">
                <Badge variant="primary" className="w-fit">{categories.find((c) => c.id === article.categoryId)?.name}</Badge>
                <h2 className="mt-3 font-heading text-base font-bold leading-snug text-brand-navy group-hover:text-brand-primary">{article.title}</h2>
                <p className="mt-2 line-clamp-3 text-xs leading-relaxed text-ink-secondary">{article.excerpt}</p>
                <div className="mt-auto flex items-center justify-between pt-4 mt-4 text-[11px] text-ink-muted">
                  <span className="inline-flex items-center gap-1"><Clock className="h-3.5 w-3.5" /> {article.readMinutes} menit · {formatShortDate(article.publishedAt)}</span>
                  <span className="inline-flex items-center gap-1 font-semibold text-brand-primary">Baca <ArrowRight className="h-3.5 w-3.5" /></span>
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
