import { serviceHighlights } from "@/tugaskawan/data/layanan";
import { PageSection } from "@/tugaskawan/components/ui/PageSection";
import { SectionHeading } from "@/tugaskawan/components/ui/SectionHeading";

export function ServiceHighlightsSection() {
  return (
    <PageSection id="unggulan" tone="cream">
      <SectionHeading
        centered
        label="Yang paling sering dibutuhkan"
        title="Solusi yang bisa Anda temukan"
        description="Gambaran singkat hasil yang biasa dikerjakan, dari website sampai dokumen akademik."
      />
      <div className="mt-10 grid gap-4 md:grid-cols-3">
        {serviceHighlights.map((highlight) => (
          <article key={highlight.title} className="card p-6">
            <p className="text-[11px] font-bold tracking-[0.14em] text-[#c45516] uppercase">
              {highlight.label}
            </p>
            <h3 className="mt-3 font-display text-xl font-bold text-brand-navy">
              {highlight.title}
            </h3>
            <p className="mt-2 text-[15px] leading-7 text-[#556277]">{highlight.description}</p>
            <ul className="mt-4 flex flex-wrap gap-2">
              {highlight.points.map((point) => (
                <li
                  key={point}
                  className="rounded-full bg-[#F27A35]/10 px-3 py-1 text-[12px] font-semibold text-[#a84a18]"
                >
                  {point}
                </li>
              ))}
            </ul>
          </article>
        ))}
      </div>
      <p className="mt-6 text-center text-[13px] text-[#7a8698]">
        Visual di atas adalah ilustrasi, bukan hasil klien tertentu.
      </p>
    </PageSection>
  );
}
