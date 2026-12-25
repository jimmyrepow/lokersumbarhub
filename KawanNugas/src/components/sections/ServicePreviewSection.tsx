import { links } from "@/config/links";
import { ServiceCards } from "@/components/services/ServiceCards";
import { PageSection } from "@/components/ui/PageSection";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { TextLink } from "@/components/ui/TextLink";

export function ServicePreviewSection() {
  return (
    <PageSection id="layananRingkas" tone="cream">
      <div className="flex flex-wrap items-end justify-between gap-6">
        <SectionHeading
          label="Yang bisa dibantu"
          title="Layanan dalam satu tempat"
          description="Pilih kategori yang paling dekat dengan kebutuhan Anda. Detailnya bisa didiskusikan saat konsultasi."
        />
        <TextLink href={links.services}>Lihat semua layanan</TextLink>
      </div>
      <div className="mt-10">
        <ServiceCards compact />
      </div>
    </PageSection>
  );
}
