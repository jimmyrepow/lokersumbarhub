export const dynamic = "force-dynamic";

import {getDb, preloadDb } from "@/lib/db";
import { AdminArticlesManager } from "@/components/dashboard/admin-articles-manager";

export default async function AdminArticlesPage() {
  await preloadDb();
  const db = getDb();
  return (
    <div className="space-y-5">
      <div>
        <h2 className="font-heading text-lg font-bold text-brand-navy">Artikel & Edukasi Karier</h2>
        <p className="mt-1 text-sm text-ink-secondary">Kelola artikel panduan karier, tips melamar kerja, dan informasi pasar kerja.</p>
      </div>
      <AdminArticlesManager articles={db.articles} categories={db.articleCategories} />
    </div>
  );
}
