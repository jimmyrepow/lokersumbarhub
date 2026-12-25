import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "LokerSumbarHub — Portal Lowongan Kerja Sumatera Barat",
    short_name: "LokerSumbarHub",
    description:
      "Cari lowongan kerja di seluruh kabupaten dan kota Sumatera Barat, kelola CV, simpan lowongan, dan lamar dengan mudah.",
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
      { name: "Cari Lowongan", short_name: "Lowongan", url: "/lowongan", icons: [{ src: "/icons/icon-192.png", sizes: "192x192" }] },
      { name: "Artikel Karier", short_name: "Artikel", url: "/artikel", icons: [{ src: "/icons/icon-192.png", sizes: "192x192" }] },
      { name: "Lapor Lowongan", short_name: "Lapor", url: "/lapor", icons: [{ src: "/icons/icon-192.png", sizes: "192x192" }] },
    ],
  };
}
