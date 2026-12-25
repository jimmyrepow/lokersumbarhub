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
      <Navbar profile={profile} />
      <main id="konten-utama" className="min-h-[60vh]">
        {children}
      </main>
      <Footer profile={profile} />
    </div>
  );
}
