import type { MetadataRoute } from "next";
import { CATEGORIES, LOCATIONS } from "@/lib/constants";
import { getActiveJobs, getPublicCompanies, getPublishedArticles } from "@/lib/queries";

const base = (process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000").replace(/\/$/, "");

export default function sitemap(): MetadataRoute.Sitemap {
  const staticPaths = [
    "",
    "/loker",
    "/lowongan",
    "/perusahaan",
    "/artikel",
    "/tugaskawan",
    "/tugaskawan/layanan",
    "/tugaskawan/layanan/akademik",
    "/tugaskawan/layanan/data",
    "/tugaskawan/layanan/desain",
    "/tugaskawan/layanan/web",
    "/tugaskawan/layanan/multimedia",
    "/tugaskawan/kontak",
    "/tugaskawan/portfolio",
    "/tentang",
    "/kontak",
    "/lapor",
    "/login",
    "/register",
    "/informasi/kebijakan-privasi",
    "/informasi/syarat-dan-ketentuan",
    "/informasi/disclaimer",
  ];
  const now = new Date();
  const entries: MetadataRoute.Sitemap = staticPaths.map((path) => ({
    url: `${base}${path}`,
    lastModified: now,
    changeFrequency: path === "" || path === "/lowongan" || path === "/loker" ? "daily" : "monthly",
    priority: path === "" ? 1 : path === "/lowongan" || path === "/loker" ? 0.9 : path === "/tugaskawan" ? 0.85 : 0.5,
  }));

  for (const category of CATEGORIES) {
    entries.push({ url: `${base}/kategori/${category.slug}`, lastModified: now, changeFrequency: "weekly", priority: 0.7 });
  }
  for (const location of LOCATIONS) {
    entries.push({ url: `${base}/lokasi/${location.slug}`, lastModified: now, changeFrequency: "weekly", priority: 0.7 });
  }
  for (const job of getActiveJobs()) {
    entries.push({ url: `${base}/lowongan/${job.slug}`, lastModified: new Date(job.updatedAt || job.publishedAt || now), changeFrequency: "weekly", priority: 0.8 });
  }
  for (const company of getPublicCompanies()) {
    entries.push({ url: `${base}/perusahaan/${company.slug}`, lastModified: new Date(company.updatedAt), changeFrequency: "monthly", priority: 0.6 });
  }
  for (const article of getPublishedArticles()) {
    entries.push({ url: `${base}/artikel/${article.slug}`, lastModified: new Date(article.updatedAt), changeFrequency: "monthly", priority: 0.6 });
  }
  return entries;
}
