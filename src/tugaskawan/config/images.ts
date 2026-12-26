import type { ServiceSlug } from "@/tugaskawan/types/content";

export const brandImages = {
  logo: "/tugaskawan/images/logo.webp",
  hero: "/images/sumbarhub/creative-learning-essentials.webp",
} as const;

export const serviceIconImages: Record<ServiceSlug, string> = {
  akademik: "/tugaskawan/images/icon-akademik.webp",
  web: "/tugaskawan/images/icon-web.webp",
  data: "/tugaskawan/images/icon-data.webp",
  desain: "/tugaskawan/images/icon-desain.webp",
  multimedia: "/tugaskawan/images/icon-multimedia.webp",
};
