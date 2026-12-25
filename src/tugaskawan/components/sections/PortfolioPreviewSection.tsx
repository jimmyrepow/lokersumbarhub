import { links } from "@/tugaskawan/config/links";
import { PortfolioGrid } from "@/tugaskawan/components/portfolio/PortfolioGrid";
import { PageSection } from "@/tugaskawan/components/ui/PageSection";
import { SectionHeading } from "@/tugaskawan/components/ui/SectionHeading";
import { TextLink } from "@/tugaskawan/components/ui/TextLink";
import { getPublicPortfolio } from "@/tugaskawan/lib/services/public-content";

export async function PortfolioPreviewSection() {
  const items = await getPublicPortfolio();
  return (
    <PageSection id="portfolioPreview">
      <div className="flex flex-wrap items-end justify-between gap-6">
        <SectionHeading
          label="Contoh hasil"
          title="Gambaran hasil pekerjaan"
          description="Lihat beberapa contoh pekerjaan. Buka halaman portofolio untuk melihat semua contoh."
        />
        <TextLink href={links.portfolio}>Lihat semua portofolio</TextLink>
      </div>
      <div className="mt-10">
        <PortfolioGrid limit={3} items={items} />
      </div>
      <p className="mt-6 text-center text-[13px] text-[#7a8698]">
        Contoh di atas merupakan ilustrasi, bukan hasil pekerjaan klien.
      </p>
    </PageSection>
  );
}
