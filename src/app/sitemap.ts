import { preloadDb } from "@/lib/db";
export const dynamic = "force-dynamic";

import type { MetadataRoute } from "next";
import { CATEGORIES, LOCATIONS } from "@/lib/constants";
import { getActiveJobs, getPublicCompanies, getPublishedArticles } from "@/lib/queries";
import { getSiteUrl } from "@/lib/seo";

const base = getSiteUrl();

type StaticRoute = {
  path: string;
  changeFrequency: MetadataRoute.Sitemap[number]["changeFrequency"];
  priority: number;
};

const staticRoutes: StaticRoute[] = [
  { path: "", changeFrequency: "daily", priority: 1 },
  { path: "/loker", changeFrequency: "daily", priority: 0.9 },
  { path: "/lowongan", changeFrequency: "daily", priority: 0.9 },
  { path: "/perusahaan", changeFrequency: "weekly", priority: 0.7 },
  { path: "/artikel", changeFrequency: "weekly", priority: 0.7 },
  { path: "/cv-builder", changeFrequency: "monthly", priority: 0.7 },
  { path: "/tugaskawan", changeFrequency: "weekly", priority: 0.85 },
  { path: "/tugaskawan/layanan", changeFrequency: "weekly", priority: 0.8 },
  { path: "/tugaskawan/layanan/akademik", changeFrequency: "monthly", priority: 0.7 },
  { path: "/tugaskawan/layanan/data", changeFrequency: "monthly", priority: 0.7 },
  { path: "/tugaskawan/layanan/desain", changeFrequency: "monthly", priority: 0.7 },
  { path: "/tugaskawan/layanan/web", changeFrequency: "monthly", priority: 0.7 },
  { path: "/tugaskawan/layanan/multimedia", changeFrequency: "monthly", priority: 0.7 },
  { path: "/tugaskawan/kontak", changeFrequency: "monthly", priority: 0.6 },
  { path: "/tugaskawan/portfolio", changeFrequency: "monthly", priority: 0.6 },
  { path: "/tentang", changeFrequency: "monthly", priority: 0.5 },
  { path: "/kontak", changeFrequency: "monthly", priority: 0.5 },
  { path: "/lapor", changeFrequency: "monthly", priority: 0.4 },
  { path: "/informasi/kebijakan-privasi", changeFrequency: "yearly", priority: 0.3 },
  { path: "/informasi/syarat-dan-ketentuan", changeFrequency: "yearly", priority: 0.3 },
  { path: "/informasi/disclaimer", changeFrequency: "yearly", priority: 0.3 },
];

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  await preloadDb();
  const now = new Date();
  const entries: MetadataRoute.Sitemap = staticRoutes.map(({ path, changeFrequency, priority }) => ({
    url: `${base}${path}`,
    lastModified: now,
    changeFrequency,
    priority,
  }));

  for (const category of CATEGORIES) {
    entries.push({ url: `${base}/kategori/${category.slug}`, lastModified: now, changeFrequency: "weekly", priority: 0.7 });
  }
  for (const location of LOCATIONS) {
    entries.push({ url: `${base}/lokasi/${location.slug}`, lastModified: now, changeFrequency: "weekly", priority: 0.7 });
  }
  for (const job of getActiveJobs()) {
    entries.push({
      url: `${base}/lowongan/${job.slug}`,
      lastModified: new Date(job.updatedAt || job.publishedAt || now),
      changeFrequency: "weekly",
      priority: 0.8,
    });
  }
  for (const company of getPublicCompanies()) {
    entries.push({ url: `${base}/perusahaan/${company.slug}`, lastModified: new Date(company.updatedAt), changeFrequency: "monthly", priority: 0.6 });
  }
  for (const article of getPublishedArticles()) {
    entries.push({ url: `${base}/artikel/${article.slug}`, lastModified: new Date(article.updatedAt), changeFrequency: "monthly", priority: 0.6 });
  }
  return entries;
}
