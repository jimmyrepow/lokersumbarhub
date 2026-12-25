import { PortfolioGrid } from "@/tugaskawan/components/portfolio/PortfolioGrid";
import { PageSection } from "@/tugaskawan/components/ui/PageSection";
import { SectionHeading } from "@/tugaskawan/components/ui/SectionHeading";
import { getPublicPortfolio } from "@/tugaskawan/lib/services/public-content";

export async function PortfolioGallerySection() {
  const items = await getPublicPortfolio();
  return (
    <PageSection id="portfolio">
      <SectionHeading
        centered
        label="Jelajahi contoh"
        title="Saring sesuai kebutuhan"
        description="Pilih filter, lalu buka detailnya."
      />
      <div className="mt-10">
        <PortfolioGrid showFilter items={items} />
      </div>
      <p className="mt-6 text-center text-[13px] text-[#7a8698]">
        Seluruh item adalah demo ilustrasi, bukan pekerjaan klien asli.
      </p>
    </PageSection>
  );
}
