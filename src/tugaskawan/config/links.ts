import { site, type SiteConfig } from "@/tugaskawan/config/site";

export const links = {
  home: "/tugaskawan",
  hub: "/",
  services: "/tugaskawan/layanan",
  portfolio: "/tugaskawan/portfolio",
  faq: "/tugaskawan/layanan#faq",
  homeFaq: "/tugaskawan/#faq",
  consultation: "/tugaskawan/#konsultasi",
  process: "/tugaskawan/#alur",
  instagram: `https://www.instagram.com/${site.instagram}/`,
} as const;

export function getWhatsappLink(message: string, profile: SiteConfig = site): string | null {
  if (!profile.whatsapp) return null;
  return `https://wa.me/${profile.whatsapp}?text=${encodeURIComponent(message)}`;
}

