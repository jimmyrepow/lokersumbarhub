import { links } from "@/tugaskawan/config/links";
import { site, type SiteConfig } from "@/tugaskawan/config/site";

export type NavLink = {
  href: string;
  label: string;
  matchPath?: string;
  active?: boolean;
  external?: boolean;
};

export type NavItem = NavLink & {
  children?: NavLink[];
};

export function buildNavItems(profile: SiteConfig = site): NavItem[] {
  const instagramUrl = `https://www.instagram.com/${profile.instagram}/`;
  const whatsappUrl = `https://wa.me/${profile.whatsapp}`;
  return [
    { href: links.home, label: "Beranda", matchPath: "/tugaskawan" },
    {
      href: "/tugaskawan/#keunggulan",
      label: "Tentang",
      children: [
        { href: "/tugaskawan/#keunggulan", label: "Kenapa TugasKawan" },
        { href: "/tugaskawan/#alur", label: "Cara Pemesanan" },
        { href: "/panduan", label: "Panduan Pengguna" },
        { href: "/tugaskawan/#harga", label: "Harga & Estimasi" },
        { href: "/tugaskawan/#testimoni", label: "Testimoni" },
        { href: "/tugaskawan/#faq", label: "Pertanyaan Umum (FAQ)" },
      ],
    },
    {
      href: links.services,
      label: "Layanan",
      matchPath: "/tugaskawan/layanan",
      children: [
        { href: links.services, label: "Semua Layanan" },
        { href: "/tugaskawan/layanan#service-akademik", label: "Bantuan Akademik" },
        { href: "/tugaskawan/layanan#service-data", label: "Olah Data & SPSS" },
        { href: "/tugaskawan/layanan#service-desain", label: "Makalah, PPT & Desain" },
        { href: "/tugaskawan/layanan#service-web", label: "Website dan Aplikasi" },
        { href: "/tugaskawan/layanan#service-multimedia", label: "Multimedia & Kreatif" },
      ],
    },
    { href: links.portfolio, label: "Portofolio", matchPath: "/tugaskawan/portfolio" },
    {
      href: links.consultation,
      label: "Kontak",
      children: [
        { href: links.consultation, label: "Form Konsultasi" },
        { href: instagramUrl, label: profile.instagramHandle, external: true },
        {
          href: whatsappUrl,
          label: "WhatsApp Admin",
          external: true,
        },
        { href: "/tugaskawan/layanan#faq", label: "FAQ Lengkap" },
      ],
    },
  ];
}

export const navItems: NavItem[] = buildNavItems(site);

export const navLinks: NavLink[] = navItems.map((item) => ({
  href: item.href,
  label: item.label,
  matchPath: item.matchPath,
  active: item.active,
  external: item.external,
}));

export const footerExploreLinks: NavLink[] = [
  { href: links.home, label: "Beranda" },
  { href: "/panduan", label: "Panduan Pengguna" },
  { href: links.services, label: "Layanan" },
  { href: links.portfolio, label: "Portofolio" },
  { href: links.process, label: "Cara Pemesanan" },
  { href: links.faq, label: "FAQ Lengkap" },
];

export function buildFooterContactLinks(profile: SiteConfig = site): NavLink[] {
  return [
    { href: `https://www.instagram.com/${profile.instagram}/`, label: profile.instagramHandle, external: true },
    { href: links.consultation, label: "Form konsultasi" },
    { href: links.faq, label: "Pertanyaan umum" },
  ];
}

export const footerContactLinks: NavLink[] = buildFooterContactLinks(site);
