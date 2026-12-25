import type { Metadata } from "next";
import { Footer } from "@/tugaskawan/components/layout/Footer";
import { Navbar } from "@/tugaskawan/components/layout/Navbar";
import { rootMetadata } from "@/tugaskawan/config/metadata";

export const metadata: Metadata = rootMetadata;

export default function TugasKawanLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="tk-scope">
      <a
        href="#konten-utama"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[200] focus:rounded-xl focus:bg-[#F27A35] focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-[#142746]"
      >
        Lewati ke konten utama
      </a>
      <Navbar />
      <main id="konten-utama" className="min-h-[60vh]">
        {children}
      </main>
      <Footer />
    </div>
  );
}
