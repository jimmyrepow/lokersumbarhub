import { links } from "@/config/links";
import { PortfolioGrid } from "@/components/portfolio/PortfolioGrid";
import { PageSection } from "@/components/ui/PageSection";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { TextLink } from "@/components/ui/TextLink";
import { getPublicPortfolio } from "@/lib/services/public-content";

export async function PortfolioPreviewSection() {
  const items = await getPublicPortfolio();
  return (
    <PageSection id="portfolioPreview">
      <div className="flex flex-wrap items-end justify-between gap-6">
        <SectionHeading
          label="Contoh hasil"
          title="Gambaran hasil pekerjaan"
          description="Beberapa contoh dari kumpulan demo project. Lihat halaman portfolio untuk filter dan detail lainnya."
        />
        <TextLink href={links.portfolio}>Lihat semua portfolio</TextLink>
      </div>
      <div className="mt-10">
        <PortfolioGrid limit={3} items={items} />
      </div>
      <p className="mt-6 text-center text-[13px] text-[#7a8698]">
        Contoh di atas adalah demo ilustrasi, bukan pekerjaan klien.
      </p>
    </PageSection>
  );
}
