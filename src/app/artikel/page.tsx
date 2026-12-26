export const dynamic = "force-dynamic";

import type { Metadata } from "next";
import { SiteShell } from "@/components/layout/site-shell";
import { ArticleBrowser } from "@/components/articles/article-browser";
import {getDb, preloadDb } from "@/lib/db";
import { getPublishedArticles } from "@/lib/queries";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  path: "/artikel",
  title: "Artikel & Tips Karier",
  description: "Tips membuat CV, persiapan wawancara kerja, panduan karier untuk fresh graduate, dan informasi ketenagakerjaan di Sumatera Barat.",
});

export default async function ArticlesPage() {
  await preloadDb();
  const db = getDb();
  const articles = getPublishedArticles();
  return (
    <SiteShell>
      <div className="border-b border-line bg-brand-pale py-10">
        <div className="container-main">
          <span className="text-xs font-bold uppercase tracking-wider text-brand-orange">Pusat Informasi Karier</span>
          <h1 className="mt-2 font-heading text-3xl font-extrabold text-brand-navy sm:text-4xl">Artikel & Tips Karier</h1>
          <p className="mt-2 max-w-2xl text-sm text-ink-secondary sm:text-base">
            Panduan praktis untuk mempersiapkan diri memasuki dunia kerja, mengasah keterampilan, dan mencari pekerjaan dengan aman.
          </p>
        </div>
      </div>
      <div className="container-main py-10">
        <ArticleBrowser articles={articles} categories={db.articleCategories} />
      </div>
    </SiteShell>
  );
}
