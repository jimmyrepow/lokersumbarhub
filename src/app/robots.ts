import type { MetadataRoute } from "next";

const base = (process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000").replace(/\/$/, "");

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: ["/api/", "/dashboard", "/employer", "/admin", "/tugaskawan/admin", "/login", "/register", "/lupa-password", "/reset-password", "/verifikasi-email"],
      },
    ],
    sitemap: `${base}/sitemap.xml`,
  };
}
