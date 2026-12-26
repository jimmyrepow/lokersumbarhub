import type { Metadata } from "next";
import { ServiceCards } from "@/tugaskawan/components/services/ServiceCards";
import { AdvantagesSection } from "@/tugaskawan/components/sections/AdvantagesSection";
import { ConsultationSection } from "@/tugaskawan/components/sections/ConsultationSection";
import { FaqSection } from "@/tugaskawan/components/sections/FaqSection";
import { PageHeader } from "@/tugaskawan/components/sections/PageHeader";
import { PricingSection } from "@/tugaskawan/components/sections/PricingSection";
import { ServiceHighlightsSection } from "@/tugaskawan/components/sections/ServiceHighlightsSection";
import { links } from "@/tugaskawan/config/links";
import { PageSection } from "@/tugaskawan/components/ui/PageSection";
import { SectionHeading } from "@/tugaskawan/components/ui/SectionHeading";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  path: "/tugaskawan/layanan",
  title: "Layanan",
  description: "Lima kategori layanan TugasKawan by SUMBARHUB: pendampingan akademik, olah data, desain presentasi, pembuatan website, dan multimedia di Padang & Sumatera Barat.",
  image: "/tugaskawan/og-image.webp",
  siteName: "TugasKawan by SUMBARHUB",
});

export default function LayananPage() {
  return (
    <>
      <PageHeader
        label="Katalog Layanan"
        title="Berbagai layanan untuk kebutuhan Anda"
        description="Lima kategori utama, mulai dari bantuan akademik sampai project kreatif. Buka detail lalu pilih yang paling mendekati kebutuhan Anda."
        cta={{ label: "Konsultasi Sekarang", href: links.consultation }}
        illustration={{
          src: "/images/sumbarhub/digital-ecosystem-community-illustration.webp",
          alt: "Komunitas akademik dan kreatif berkolaborasi dalam ekosistem digital",
        }}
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
