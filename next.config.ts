import type { NextConfig } from "next";

type HeaderEntry = { key: string; value: string };

const scriptSrc = process.env.NODE_ENV === "development"
  ? "'self' 'unsafe-inline' 'unsafe-eval'"
  : "'self' 'unsafe-inline'";

const contentSecurityPolicy = [
  "default-src 'self'",
  `script-src ${scriptSrc}`,
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob: https:",
  "font-src 'self' data:",
  "connect-src 'self' https: wss: ws:",
  "media-src 'self' https:",
  "frame-src 'self'",
  "frame-ancestors 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "object-src 'none'",
].join("; ");

const securityHeaders: HeaderEntry[] = [
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), payment=()" },
  { key: "Content-Security-Policy", value: contentSecurityPolicy },
  { key: "Strict-Transport-Security", value: "max-age=31536000; includeSubDomains" },
  { key: "Cross-Origin-Opener-Policy", value: "same-origin" },
  { key: "X-DNS-Prefetch-Control", value: "off" },
  { key: "X-Permitted-Cross-Domain-Policies", value: "none" },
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
      { source: "/logo.svg", destination: "/logo.webp", permanent: true },
      { source: "/logo.png", destination: "/logo.webp", permanent: true },
      { source: "/images/brand/emblem.webp", destination: "/logo.webp", permanent: true },
      { source: "/emblem.webp", destination: "/logo.webp", permanent: true },
      { source: "/og-image.svg", destination: "/og-image.webp", permanent: true },
      { source: "/lupa-password", destination: "/login", permanent: false },
      { source: "/reset-password", destination: "/login", permanent: false },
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
          { key: "Cache-Control", value: "public, max-age=60, stale-while-revalidate=300" },
        ],
      },
      {
        source: "/manifest.json",
        headers: [
          { key: "Content-Type", value: "application/manifest+json; charset=utf-8" },
          { key: "Cache-Control", value: "public, max-age=60, stale-while-revalidate=300" },
        ],
      },
      {
        source: "/sw.js",
        headers: [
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
