import type { Metadata } from "next";
import { ServiceCards } from "@/components/services/ServiceCards";
import { AdvantagesSection } from "@/components/sections/AdvantagesSection";
import { ConsultationSection } from "@/components/sections/ConsultationSection";
import { FaqSection } from "@/components/sections/FaqSection";
import { PageHeader } from "@/components/sections/PageHeader";
import { PricingSection } from "@/components/sections/PricingSection";
import { ServiceHighlightsSection } from "@/components/sections/ServiceHighlightsSection";
import { links } from "@/config/links";
import { PageSection } from "@/components/ui/PageSection";
import { SectionHeading } from "@/components/ui/SectionHeading";

export const metadata: Metadata = { title: "Layanan" };

export default function LayananPage() {
  return (
    <>
      <PageHeader
        label="Katalog Layanan"
        title="Berbagai layanan untuk kebutuhan Anda"
        description="Lima kategori utama, mulai dari bantuan akademik sampai project kreatif. Buka detail lalu pilih yang paling mendekati kebutuhan Anda."
        cta={{ label: "Konsultasi Sekarang", href: links.consultation }}
      />

      <PageSection id="layananLengkap">
        <SectionHeading
          centered
          label="Lima kategori"
          title="Pilih yang paling sesuai"
          description="Setiap kategori berisi contoh pekerjaan yang bisa dibantu. Klik tombol di kartu untuk langsung memilih kategori di form."
        />
        <div className="mt-10">
          <ServiceCards />
        </div>
      </PageSection>

      <ServiceHighlightsSection />
      <PricingSection />
      <AdvantagesSection />

      <FaqSection
        id="faq"
        tone="default"
        label="FAQ Lengkap"
        title="Pertanyaan seputar layanan"
        description="Jawaban untuk pertanyaan yang paling sering muncul sebelum mulai konsultasi."
        link={{ href: links.homeFaq, label: "Lihat versi ringkas" }}
      />

      <ConsultationSection />
    </>
  );
}
