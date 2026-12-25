import type { Metadata } from "next";
import { ConsultationSection } from "@/components/sections/ConsultationSection";
import { PageHeader } from "@/components/sections/PageHeader";
import { PortfolioGallerySection } from "@/components/sections/PortfolioGallerySection";
import { links } from "@/config/links";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Portfolio" };

export default function PortfolioPage() {
  return (
    <>
      <PageHeader
        label="Portfolio"
        title="Project & hasil pekerjaan"
        description="Delapan contoh project ilustratif dari berbagai kategori. Saring sesuai kebutuhan, lalu buka detailnya."
        cta={{ label: "Buat yang Serupa", href: links.consultation }}
      />
      <PortfolioGallerySection />
      <ConsultationSection />
    </>
  );
}
