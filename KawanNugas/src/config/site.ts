export type SiteConfig = {
  name: string;
  tagline: string;
  subtitle: string;
  description: string;
  whatsapp: string;
  instagram: string;
  instagramHandle: string;
  siteUrl: string;
};

export const site: SiteConfig = {
  name: "KawanNugas",
  tagline: "Jasa Tugas Padang",
  subtitle: "Jasa Bantuan Tugas Padang & Sumbar",
  description:
    "Layanan pendampingan akademik, konsultasi makalah, desain PPT, olah data, dan layanan digital untuk pelajar dan mahasiswa di Padang dan Sumatera Barat.",
  whatsapp: "6283186076296",
  instagram: "kawannugas.id",
  instagramHandle: "@kawannugas.id",
  siteUrl: process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000",
};
