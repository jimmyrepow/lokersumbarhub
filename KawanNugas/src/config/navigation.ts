import { links } from "@/config/links";
import { site } from "@/config/site";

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
  { href: links.home, label: "Beranda", matchPath: "/" },
  {
    href: "/#keunggulan",
    label: "Tentang",
    children: [
      { href: "/#keunggulan", label: "Kenapa KawanNugas" },
      { href: "/#alur", label: "Cara Pemesanan" },
      { href: "/#harga", label: "Harga & Estimasi" },
      { href: "/#testimoni", label: "Testimoni" },
      { href: "/#faq", label: "Pertanyaan Umum (FAQ)" },
    ],
  },
  {
    href: links.services,
    label: "Layanan",
    matchPath: "/layanan",
    children: [
      { href: links.services, label: "Semua Layanan" },
      { href: "/layanan#service-akademik", label: "Bantuan Akademik" },
      { href: "/layanan#service-data", label: "Olah Data & SPSS" },
      { href: "/layanan#service-desain", label: "Makalah, PPT & Desain" },
      { href: "/layanan#service-web", label: "Website & Programming" },
      { href: "/layanan#service-multimedia", label: "Multimedia & Kreatif" },
    ],
  },
  { href: links.portfolio, label: "Portfolio", matchPath: "/portfolio" },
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
      { href: "/layanan#faq", label: "FAQ Lengkap" },
    ],
  },
];

export const navLinks: NavLink[] = navItems.map(({ children, ...item }) => item);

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
