import type { ServiceSlug } from "@/types/content";

export const brandImages = {
  logo: "/images/logo.webp",
  hero: "/images/hero.webp",
} as const;

export const serviceIconImages: Record<ServiceSlug, string> = {
  akademik: "/images/icon-akademik.webp",
  web: "/images/icon-web.webp",
  data: "/images/icon-data.webp",
  desain: "/images/icon-desain.webp",
  multimedia: "/images/icon-multimedia.webp",
};
