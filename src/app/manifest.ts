import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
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
}
