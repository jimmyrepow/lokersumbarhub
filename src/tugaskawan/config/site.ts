export type SiteConfig = {
  name: string;
  parentBrand: string;
  tagline: string;
  subtitle: string;
  description: string;
  whatsapp: string;
  instagram: string;
  instagramHandle: string;
  siteUrl: string;
};

// Nilai default = isi tabel BotProfileConfig (profil "tugaskawan") di database.
// Nilai aktif dibaca dari database lewat getSiteProfile() di server.
export const DEFAULT_TUGASKAWAN_INSTAGRAM = "tugaskawan.id";
export const DEFAULT_TUGASKAWAN_WHATSAPP = "6283186076296";

const instagram = DEFAULT_TUGASKAWAN_INSTAGRAM;
const whatsapp = DEFAULT_TUGASKAWAN_WHATSAPP;

export const site: SiteConfig = {
  name: "TugasKawan",
  parentBrand: "SUMBARHUB",
  tagline: "Pendampingan Akademik & Layanan Kreatif",
  subtitle: "Bantuan Akademik & Layanan Digital Padang & Sumbar",
  description:
    "TugasKawan by SUMBARHUB: pendampingan akademik, konsultasi makalah, desain PPT, olah data, dan layanan digital untuk pelajar dan mahasiswa di Padang dan Sumatera Barat.",
  whatsapp,
  instagram,
  instagramHandle: `@${instagram}`,
  siteUrl: process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000",
};
