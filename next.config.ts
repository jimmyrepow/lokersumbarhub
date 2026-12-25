import type { NextConfig } from "next";

type HeaderEntry = { key: string; value: string };

const securityHeaders: HeaderEntry[] = [
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
];

const immutableAssetHeaders: HeaderEntry[] = [
  { key: "Cache-Control", value: "public, max-age=31536000, immutable" },
];

const nextConfig: NextConfig = {
  poweredByHeader: false,
  compress: true,
  images: {
    unoptimized: true,
  },
  async redirects() {
    return [
      { source: "/loker/lowongan", destination: "/lowongan", permanent: true },
      { source: "/loker/lowongan/:slug", destination: "/lowongan/:slug", permanent: true },
      { source: "/loker/perusahaan", destination: "/perusahaan", permanent: true },
      { source: "/loker/perusahaan/:slug", destination: "/perusahaan/:slug", permanent: true },
      { source: "/loker/artikel", destination: "/artikel", permanent: true },
      { source: "/loker/tentang", destination: "/tentang", permanent: true },
      { source: "/loker/kontak", destination: "/kontak", permanent: true },
      { source: "/loker/lapor", destination: "/lapor", permanent: true },
      { source: "/review/:token", destination: "/tugaskawan/review/:token", permanent: true },
      { source: "/portfolio", destination: "/tugaskawan/portfolio", permanent: true },
      { source: "/tugaskawan/layanan/olah-data", destination: "/tugaskawan/layanan/data", permanent: true },
    ];
  },
  async headers() {
    return [
      { source: "/(.*)", headers: securityHeaders },
      {
        source: "/manifest.webmanifest",
        headers: [
          { key: "Content-Type", value: "application/manifest+json; charset=utf-8" },
          { key: "Cache-Control", value: "public, max-age=3600, stale-while-revalidate=86400" },
        ],
      },
      {
        source: "/manifest.json",
        headers: [
          { key: "Content-Type", value: "application/manifest+json; charset=utf-8" },
          { key: "Cache-Control", value: "public, max-age=3600, stale-while-revalidate=86400" },
        ],
      },
      {
        source: "/sw.js",
        headers: [
          ...securityHeaders,
          { key: "Cache-Control", value: "no-cache, no-store, must-revalidate" },
          { key: "Service-Worker-Allowed", value: "/" },
        ],
      },
      { source: "/_next/static/:path*", headers: immutableAssetHeaders },
      { source: "/:path*.(png|jpg|jpeg|svg|webp|ico|woff2?)", headers: immutableAssetHeaders },
      { source: "/api/:path*", headers: [{ key: "Cache-Control", value: "private, no-store, max-age=0" }] },
    ];
  },
};

export default nextConfig;
