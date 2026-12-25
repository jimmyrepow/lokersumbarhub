import { serviceAdvantages } from "@/tugaskawan/data/layanan";
import { PageSection } from "@/tugaskawan/components/ui/PageSection";
import { SectionHeading } from "@/tugaskawan/components/ui/SectionHeading";

export function AdvantagesSection() {
  return (
    <PageSection id="keunggulan" tone="cream">
      <SectionHeading
        centered
        label="Kenapa TugasKawan"
        title="Alur jelas, komunikasi mudah"
        description="Kami mengutamakan kesepakatan yang transparan dan hasil yang bisa langsung dipakai."
      />
      <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {serviceAdvantages.map((advantage) => (
          <article key={advantage.title} className="card p-6">
            <h3 className="font-display text-lg font-bold text-brand-navy">
              {advantage.title}
            </h3>
            <p className="mt-2 text-[15px] leading-7 text-[#556277]">
              {advantage.description}
            </p>
          </article>
        ))}
      </div>
    </PageSection>
  );
}
