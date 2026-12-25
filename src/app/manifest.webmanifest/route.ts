import { NextResponse, type NextRequest } from "next/server";

const manifest = {
  name: "SUMBARHUB — Platform Informasi dan Layanan Sumatera Barat",
  short_name: "SUMBARHUB",
  description:
    "Satu tempat untuk menemukan peluang karier (LokerSumbarHub) dan dukungan akademik serta layanan kreatif (TugasKawan) di Sumatera Barat.",
  start_url: "/",
  scope: "/",
  display: "standalone",
  orientation: "portrait",
  background_color: "#FFFFFF",
  theme_color: "#1255A0",
  lang: "id",
  dir: "ltr",
  categories: ["business", "jobs", "productivity"],
  icons: [
    { src: "/icons/icon-192.png", sizes: "192x192", type: "image/png", purpose: "any" },
    { src: "/icons/icon-512.png", sizes: "512x512", type: "image/png", purpose: "any" },
    { src: "/icons/icon-maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    { src: "/icons/apple-touch-icon.png", sizes: "180x180", type: "image/png", purpose: "any" },
  ],
  shortcuts: [
    { name: "LokerSumbarHub", short_name: "Loker", url: "/loker", icons: [{ src: "/icons/icon-192.png", sizes: "192x192" }] },
    { name: "TugasKawan", short_name: "TugasKawan", url: "/tugaskawan", icons: [{ src: "/icons/icon-192.png", sizes: "192x192" }] },
    { name: "Cari Lowongan", short_name: "Lowongan", url: "/lowongan", icons: [{ src: "/icons/icon-192.png", sizes: "192x192" }] },
    { name: "Artikel Karier", short_name: "Artikel", url: "/artikel", icons: [{ src: "/icons/icon-192.png", sizes: "192x192" }] },
  ],
};

function corsHeaders(request: NextRequest): Record<string, string> {
  const origin = request.headers.get("origin");
  const host = request.headers.get("x-forwarded-host") ?? request.headers.get("host");
  let sameOrigin = false;

  if (origin && host) {
    try {
      sameOrigin = new URL(origin).host === host;
    } catch {
      sameOrigin = false;
    }
  }

  if (sameOrigin && origin) {
    return {
      "Access-Control-Allow-Origin": origin,
      "Access-Control-Allow-Credentials": "true",
      "Timing-Allow-Origin": origin,
      Vary: "Origin",
    };
  }
  return {
    "Access-Control-Allow-Origin": "*",
    "Timing-Allow-Origin": "*",
  };
}

export function GET(request: NextRequest) {
  return NextResponse.json(manifest, {
    headers: {
      "Content-Type": "application/manifest+json; charset=utf-8",
      "Cache-Control": "public, max-age=3600, stale-while-revalidate=86400",
      ...corsHeaders(request),
    },
  });
}

export function HEAD(request: NextRequest) {
  return new NextResponse(null, {
    headers: {
      "Content-Type": "application/manifest+json; charset=utf-8",
      "Cache-Control": "public, max-age=3600, stale-while-revalidate=86400",
      ...corsHeaders(request),
    },
  });
}

export function OPTIONS(request: NextRequest) {
  return new NextResponse(null, {
    status: 204,
    headers: {
      Allow: "GET, HEAD, OPTIONS",
      ...corsHeaders(request),
    },
  });
}
