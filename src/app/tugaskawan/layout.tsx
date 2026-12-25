import type { Metadata } from "next";
import { Footer } from "@/tugaskawan/components/layout/Footer";
import { Navbar } from "@/tugaskawan/components/layout/Navbar";
import { rootMetadata } from "@/tugaskawan/config/metadata";
import { getSiteProfile } from "@/tugaskawan/lib/services/profile";

export const metadata: Metadata = rootMetadata;

export default async function TugasKawanLayout({ children }: { children: React.ReactNode }) {
  const profile = await getSiteProfile();
  return (
    <div className="tk-scope">
      <a
        href="#konten-utama"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[200] focus:rounded-xl focus:bg-brand-primary focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-white"
      >
        Lewati ke konten utama
      </a>
      <Navbar profile={profile} />
      <main id="konten-utama" className="min-h-[60vh]">
        {children}
      </main>
      <Footer profile={profile} />
    </div>
  );
}
