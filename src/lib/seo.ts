import type { Metadata } from "next";

const LOCAL_HOSTS = new Set(["localhost", "127.0.0.1", "0.0.0.0"]);

export const SITE_NAME = "SUMBARHUB";
export const DEFAULT_OG_IMAGE = "/og-image.webp";
export const DEFAULT_DESCRIPTION =
  "Satu platform untuk informasi karier dan dukungan akademik di Sumatera Barat: LokerSumbarHub untuk lowongan kerja, TugasKawan untuk pendampingan akademik dan layanan kreatif.";

export function getSiteUrl(): string {
  const candidates = [
    process.env.NEXT_PUBLIC_SITE_URL,
    process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : undefined,
    process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : undefined,
  ];

  for (const raw of candidates) {
    if (!raw) continue;
    const normalized = /^https?:\/\//i.test(raw) ? raw : `https://${raw}`;
    try {
      const url = new URL(normalized);
      if (!LOCAL_HOSTS.has(url.hostname)) return url.origin;
    } catch {
      continue;
    }
  }

  return "http://localhost:3000";
}

export const SITE_URL = getSiteUrl();
export const METADATA_BASE = new URL(SITE_URL);

export function absoluteUrl(path: string): string {
  return new URL(path, METADATA_BASE).toString();
}

export function serializeJsonLd(data: Record<string, unknown> | Array<Record<string, unknown>>): string {
  return JSON.stringify(data).replace(/</g, "\\u003c").replace(/>/g, "\\u003e").replace(/&/g, "\\u0026");
}

export function organizationJsonLd() {
  return {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: SITE_NAME,
    url: SITE_URL,
    logo: absoluteUrl("/logo.webp"),
    description: DEFAULT_DESCRIPTION,
    areaServed: { "@type": "AdministrativeArea", name: "Sumatera Barat", addressCountry: "ID" },
    contactPoint: { "@type": "ContactPoint", contactType: "customer support", availableLanguage: ["id"] },
  };
}

export function websiteJsonLd() {
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: SITE_NAME,
    url: SITE_URL,
    inLanguage: "id-ID",
    description: DEFAULT_DESCRIPTION,
  };
}

export function breadcrumbJsonLd(items: Array<{ name: string; path?: string }>) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.name,
      ...(item.path ? { item: absoluteUrl(item.path) } : {}),
    })),
  };
}

type PageMetadataOptions = {
  title: string;
  description: string;
  path: string;
  image?: string;
  imageAlt?: string;
  keywords?: string[];
  type?: "website" | "article";
  publishedTime?: string;
  modifiedTime?: string;
  noIndex?: boolean;
  siteName?: string;
};

export function pageMetadata(options: PageMetadataOptions): Metadata {
  const canonical = absoluteUrl(options.path);
  const image = options.image ?? DEFAULT_OG_IMAGE;

  return {
    metadataBase: METADATA_BASE,
    title: options.title,
    description: options.description,
    keywords: options.keywords,
    alternates: { canonical },
    openGraph: {
      title: options.title,
      description: options.description,
      url: canonical,
      siteName: options.siteName ?? SITE_NAME,
      locale: "id_ID",
      type: options.type ?? "website",
      images: [{ url: image, width: 1200, height: 630, alt: options.imageAlt ?? options.title }],
      ...(options.publishedTime ? { publishedTime: options.publishedTime } : {}),
      ...(options.modifiedTime ? { modifiedTime: options.modifiedTime } : {}),
    },
    twitter: {
      card: "summary_large_image",
      title: options.title,
      description: options.description,
      images: [image],
    },
    robots: options.noIndex ? { index: false, follow: false } : { index: true, follow: true },
  };
}

export function privateMetadata(title: string, description?: string): Metadata {
  return {
    metadataBase: METADATA_BASE,
    title,
    description,
    robots: { index: false, follow: false },
  };
}
