import type { Metadata } from "next";
import { Hero } from "@/tugaskawan/components/hero/Hero";
import { BenefitsSection } from "@/tugaskawan/components/sections/BenefitsSection";
import { ConsultationSection } from "@/tugaskawan/components/sections/ConsultationSection";
import { FaqSection } from "@/tugaskawan/components/sections/FaqSection";
import { PortfolioPreviewSection } from "@/tugaskawan/components/sections/PortfolioPreviewSection";
import { ProcessStepsSection } from "@/tugaskawan/components/sections/ProcessStepsSection";
import { ServicePreviewSection } from "@/tugaskawan/components/sections/ServicePreviewSection";
import { TestimonialsSection } from "@/tugaskawan/components/sections/TestimonialsSection";
import { links } from "@/tugaskawan/config/links";
import { consultationSectionCopy } from "@/tugaskawan/data/consultation";
import { getPublishedTestimonials } from "@/tugaskawan/lib/services/public-content";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: { absolute: "TugasKawan — Bantuan Akademik & Layanan Digital Padang & Sumbar | SUMBARHUB" },
};

export default async function Home() {
  const testimonials = await getPublishedTestimonials();
  return (
    <>
      <Hero />
      <ServicePreviewSection />
      <PortfolioPreviewSection />
      <ProcessStepsSection />
      <BenefitsSection />
      <TestimonialsSection testimonials={testimonials} />
      <FaqSection
        id="faq"
        tone="cream"
        label="Pertanyaan umum"
        title="Yang paling sering ditanya"
        description="Lima jawaban teratas untuk membantu Anda memulai. Ada pertanyaan lain?"
        link={{ href: links.faq, label: "Lihat FAQ lengkap" }}
        limit={5}
      />
      <ConsultationSection
        description={consultationSectionCopy.homeDescription}
        points={consultationSectionCopy.homePoints}
      />
    </>
  );
}
