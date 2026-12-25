import { site } from "@/tugaskawan/config/site";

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

export function getWhatsappLink(message: string): string | null {
  if (!site.whatsapp) return null;
  return `https://wa.me/${site.whatsapp}?text=${encodeURIComponent(message)}`;
}

