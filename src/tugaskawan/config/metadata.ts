import type { Metadata } from "next";
import { site } from "@/tugaskawan/config/site";

export const rootMetadata: Metadata = {
  metadataBase: new URL(site.siteUrl),
  title: { default: `${site.name} — ${site.subtitle}`, template: `%s — ${site.name}` },
  description: site.description,
  keywords: [
    "TugasKawan",
    "SUMBARHUB",
    "pendampingan akademik Padang",
    "bantuan tugas Padang",
    "jasa PPT Padang",
    "jasa makalah Padang",
    "jasa olah data SPSS Padang",
    "jasa akademik Sumbar",
    "layanan digital Padang",
  ],
  openGraph: {
    title: `${site.name} — ${site.subtitle}`,
    description: site.description,
    siteName: `${site.name} by ${site.parentBrand}`,
    locale: "id_ID",
    images: [{ url: "/tugaskawan/og-image.webp", width: 1200, height: 630, alt: site.name }],
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    site: site.instagramHandle,
    creator: site.instagramHandle,
    images: ["/tugaskawan/og-image.webp"],
  },
  robots: { index: true, follow: true },
  icons: {
    icon: ["/tugaskawan/favicon.webp", "/tugaskawan/favicon.svg"],
    apple: "/tugaskawan/apple-touch-icon.webp",
  },
};
