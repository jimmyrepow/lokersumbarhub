import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo";
import { site } from "@/tugaskawan/config/site";

export const rootMetadata: Metadata = {
  ...pageMetadata({
    title: `${site.name} — ${site.subtitle}`,
    description: site.description,
    path: "/tugaskawan",
    image: "/tugaskawan/og-image.webp",
    imageAlt: site.name,
    siteName: `${site.name} by ${site.parentBrand}`,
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
  }),
  title: { default: `${site.name} — ${site.subtitle}`, template: `%s — ${site.name}` },
  twitter: {
    card: "summary_large_image",
    site: site.instagramHandle,
    creator: site.instagramHandle,
    images: ["/tugaskawan/og-image.webp"],
  },
  icons: {
    icon: ["/tugaskawan/favicon.webp", "/tugaskawan/favicon.svg"],
    apple: "/tugaskawan/apple-touch-icon.webp",
  },
};
