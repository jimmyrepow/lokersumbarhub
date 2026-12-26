export const dynamic = "force-dynamic";

import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight, Clock, UserRound } from "lucide-react";
import { SiteShell } from "@/components/layout/site-shell";
import { Badge } from "@/components/ui/badge";
import { JsonLd } from "@/components/seo/json-ld";
import {getDb, preloadDb } from "@/lib/db";
import { absoluteUrl, breadcrumbJsonLd } from "@/lib/seo";
import { getArticleBySlug, getPublishedArticles } from "@/lib/queries";
import { pageMetadata } from "@/lib/seo";
import { formatDate } from "@/lib/utils";
import { sanitizeArticleHtml } from "@/lib/sanitize-html";

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const article = getArticleBySlug(slug);
  if (!article) return pageMetadata({ title: "Artikel tidak ditemukan", description: "Artikel tidak ditemukan di LokerSumbarHub.", path: `/artikel/${slug}`, noIndex: true });
  return pageMetadata({
    path: `/artikel/${slug}`,
    title: article.title,
    description: article.excerpt,
    type: "article",
    publishedTime: article.publishedAt,
    modifiedTime: article.updatedAt,
  });
}

export default async function ArticleDetailPage({ params }: Props) {
  await preloadDb();
  const { slug } = await params;
  const article = getArticleBySlug(slug);
  if (!article) notFound();
  const db = getDb();
  const category = db.articleCategories.find((c) => c.id === article.categoryId);
  const related = getPublishedArticles().filter((a) => a.id !== article.id).slice(0, 3);

  const jsonLd = [
    {
      "@context": "https://schema.org",
      "@type": "Article",
      headline: article.title,
      description: article.excerpt,
      datePublished: article.publishedAt,
      dateModified: article.updatedAt,
      author: { "@type": "Person", name: article.author },
      publisher: { "@type": "Organization", name: "SUMBARHUB" },
      mainEntityOfPage: absoluteUrl(`/artikel/${article.slug}`),
      inLanguage: "id-ID",
    },
    breadcrumbJsonLd([
      { name: "Beranda", path: "/" },
      { name: "Artikel & Tips Karier", path: "/artikel" },
      { name: article.title },
    ]),
  ];

  return (
    <SiteShell>
      <JsonLd data={jsonLd} />
      <div className="border-b border-line bg-brand-pale py-10">
        <div className="container-main max-w-4xl">
          <Link href="/artikel" className="inline-flex items-center gap-1.5 text-xs font-semibold text-brand-primary hover:underline">
            <ArrowLeft className="h-4 w-4" /> Kembali ke Artikel
          </Link>
          <div className="mt-5">
            {category && <Badge variant="primary">{category.name}</Badge>}
            <h1 className="mt-3 font-heading text-2xl font-extrabold leading-tight text-brand-navy sm:text-4xl">{article.title}</h1>
            <p className="mt-3 text-sm leading-relaxed text-ink-secondary sm:text-base">{article.excerpt}</p>
            <div className="mt-5 flex flex-wrap items-center gap-5 text-xs text-ink-secondary">
              <span className="inline-flex items-center gap-1.5"><UserRound className="h-4 w-4 text-brand-primary" /> {article.author}</span>
              <span className="inline-flex items-center gap-1.5"><Clock className="h-4 w-4 text-brand-primary" /> {article.readMinutes} menit baca</span>
              <span>{formatDate(article.publishedAt)}</span>
            </div>
          </div>
        </div>
      </div>

      <div className="container-main grid gap-10 py-10 lg:grid-cols-[1fr_300px]">
        <article className="card-base p-6 sm:p-10">
          <div className="mb-8 flex h-44 items-center justify-center rounded-xl" style={{ backgroundColor: article.coverColor }}>
            <span className="font-heading text-2xl font-extrabold text-white/40">LokerSumbarHub</span>
          </div>
          <div className="prose-sumbar space-y-5 text-sm leading-8 text-ink sm:text-[15px]" dangerouslySetInnerHTML={{ __html: sanitizeArticleHtml(article.content) }} />
          <div className="mt-10 rounded-xl bg-brand-pale p-5 text-sm text-ink-secondary">
            <p className="font-semibold text-brand-navy">Siap mencari peluang kerja di Sumatera Barat?</p>
            <Link href="/lowongan" className="btn-primary mt-3 py-2.5 text-xs">Cari Lowongan Sekarang</Link>
          </div>
        </article>

        <aside className="space-y-4">
          <h2 className="font-heading text-base font-bold text-brand-navy">Artikel Terkait</h2>
          {related.map((item) => (
            <Link key={item.id} href={`/artikel/${item.slug}`} className="card-base group block p-4 transition hover:border-brand-primary/35 hover:shadow-lift">
              <p className="text-[11px] font-semibold text-brand-primary">{db.articleCategories.find((c) => c.id === item.categoryId)?.name}</p>
              <h3 className="mt-1.5 font-heading text-sm font-bold leading-snug text-brand-navy group-hover:text-brand-primary">{item.title}</h3>
              <span className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-brand-primary">Baca <ArrowRight className="h-3.5 w-3.5" /></span>
            </Link>
          ))}
        </aside>
      </div>
    </SiteShell>
  );
}
