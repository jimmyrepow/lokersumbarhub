import { links } from "@/tugaskawan/config/links";
import { site } from "@/tugaskawan/config/site";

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

export const navItems: NavItem[] = [
  { href: links.home, label: "Beranda", matchPath: "/tugaskawan" },
  {
    href: "/tugaskawan/#keunggulan",
    label: "Tentang",
    children: [
      { href: "/tugaskawan/#keunggulan", label: "Kenapa TugasKawan" },
      { href: "/tugaskawan/#alur", label: "Cara Pemesanan" },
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
      { href: "/tugaskawan/layanan#service-web", label: "Website & Programming" },
      { href: "/tugaskawan/layanan#service-multimedia", label: "Multimedia & Kreatif" },
    ],
  },
  { href: links.portfolio, label: "Portfolio", matchPath: "/tugaskawan/portfolio" },
  {
    href: links.consultation,
    label: "Kontak",
    children: [
      { href: links.consultation, label: "Form Konsultasi" },
      { href: links.instagram, label: site.instagramHandle, external: true },
      {
        href: `https://wa.me/${site.whatsapp}`,
        label: "WhatsApp Admin",
        external: true,
      },
      { href: "/tugaskawan/layanan#faq", label: "FAQ Lengkap" },
    ],
  },
];

export const navLinks: NavLink[] = navItems.map((item) => ({
  href: item.href,
  label: item.label,
  matchPath: item.matchPath,
  active: item.active,
  external: item.external,
}));

export const footerExploreLinks: NavLink[] = [
  { href: links.home, label: "Beranda" },
  { href: links.services, label: "Layanan" },
  { href: links.portfolio, label: "Portfolio" },
  { href: links.process, label: "Cara Pemesanan" },
  { href: links.faq, label: "FAQ Lengkap" },
];

export const footerContactLinks: NavLink[] = [
  { href: links.instagram, label: site.instagramHandle, external: true },
  { href: links.consultation, label: "Form konsultasi" },
  { href: links.faq, label: "Pertanyaan umum" },
];
