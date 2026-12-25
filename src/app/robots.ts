import type { MetadataRoute } from "next";
import { getSiteUrl } from "@/lib/seo";

const base = getSiteUrl();

const DISALLOWED_PATHS = [
  "/api/",
  "/dashboard",
  "/employer",
  "/admin",
  "/tugaskawan/admin",
  "/tugaskawan/review/",
  "/login",
  "/register",
  "/lupa-password",
  "/reset-password",
  "/verifikasi-email",
];

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: DISALLOWED_PATHS,
      },
    ],
    sitemap: `${base}/sitemap.xml`,
    host: new URL(base).host,
  };
}
