import type { Metadata, Viewport } from "next";
import { PwaRegister } from "@/components/pwa-register";
import { ToastProvider } from "@/components/ui/toast";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000"),
  applicationName: "LokerSumbarHub",
  title: {
    default: "LokerSumbarHub — Temukan Peluang, Bangun Karier",
    template: "%s | LokerSumbarHub",
  },
  description:
    "Portal informasi dan pencarian lowongan kerja di seluruh kabupaten dan kota Sumatera Barat. Temukan peluang karier dari perusahaan, bangun profil, dan lamar lowongan dengan mudah.",
  keywords: [
    "lowongan kerja Sumatera Barat",
    "loker Padang",
    "loker Bukittinggi",
    "lowongan kerja terbaru Sumbar",
    "lowongan kerja SMA SMK Sumatera Barat",
    "karir Sumbar",
    "LokerSumbarHub",
  ],
  manifest: "/manifest.webmanifest",
  appleWebApp: {
    capable: true,
    statusBarStyle: "default",
    title: "LokerSumbarHub",
  },
  icons: {
    icon: [
      { url: "/icons/icon-192.png", sizes: "192x192", type: "image/png" },
      { url: "/icons/icon-512.png", sizes: "512x512", type: "image/png" },
    ],
    apple: [{ url: "/icons/apple-touch-icon.png", sizes: "180x180", type: "image/png" }],
  },
  openGraph: {
    type: "website",
    locale: "id_ID",
    siteName: "LokerSumbarHub",
    title: "LokerSumbarHub — Temukan Peluang, Bangun Karier",
    description: "Platform pencarian kerja khusus Sumatera Barat untuk pencari kerja dan perusahaan.",
    images: [{ url: "/og-image.svg", width: 1200, height: 630, alt: "LokerSumbarHub" }],
  },
  robots: { index: true, follow: true },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#1255A0" },
    { media: "(prefers-color-scheme: dark)", color: "#102D5C" },
  ],
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="id">
      <body className="min-h-screen flex flex-col">
        <a
          href="#konten-utama"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[200] focus:rounded-xl focus:bg-brand-primary focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-white"
        >
          Lewati ke konten utama
        </a>
        <ToastProvider>{children}</ToastProvider>
        <PwaRegister />
      </body>
    </html>
  );
}
