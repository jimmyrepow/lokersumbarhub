import type { Metadata } from "next";
import { site } from "@/config/site";

export const rootMetadata: Metadata = {
  metadataBase: new URL(site.siteUrl),
  title: { default: `${site.name} — ${site.subtitle}`, template: `%s — ${site.name}` },
  description: site.description,
  keywords: [
    "KawanNugas",
    "joki tugas Padang",
    "jasa tugas mahasiswa",
    "jasa bantuan tugas Padang",
    "jasa PPT Padang",
    "jasa makalah Padang",
    "jasa olah data SPSS Padang",
    "jasa akademik Sumbar",
    "bantuan akademik Padang",
    "layanan digital Padang",
  ],
  openGraph: {
    title: `${site.name} — ${site.subtitle}`,
    description: site.description,
    siteName: site.name,
    locale: "id_ID",
    images: [{ url: "/og-image.webp", width: 1200, height: 630, alt: site.name }],
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    site: site.instagramHandle,
    creator: site.instagramHandle,
    images: ["/og-image.webp"],
  },
  robots: { index: true, follow: true },
  icons: {
    icon: ["/favicon.webp", "/favicon.svg"],
    apple: "/apple-touch-icon.webp",
  },
};
