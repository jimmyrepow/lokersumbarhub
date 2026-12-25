import Image from "next/image";
import { PageSection } from "@/tugaskawan/components/ui/PageSection";
import { SectionHeading } from "@/tugaskawan/components/ui/SectionHeading";
import type { PublicTestimonial } from "@/tugaskawan/lib/services/public-content";

export function TestimonialsSection({ testimonials }: { testimonials: PublicTestimonial[] }) {
  if (testimonials.length === 0) return null;

  return (
    <PageSection id="testimoni" tone="cream">
      <SectionHeading
        centered
        label="Kata klien"
        title="Cerita dari yang sudah dibantu"
        description="Review asli dari klien yang pernah berkonsultasi dan memesan layanan kami."
      />
      <div className="mt-10 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {testimonials.map((item) => (
          <article key={item.id} className="card card-hover flex flex-col p-6">
            <p className="text-[15px] text-[#c45516]">{"★".repeat(Math.max(1, Math.min(5, item.rating)))}</p>
            <p className="mt-3 flex-1 whitespace-pre-wrap text-[15px] leading-7 text-[#425168]">
              “{item.content}”
            </p>
            <div className="mt-5 flex items-center gap-3 border-t border-[#efe6d4] pt-4">
              {item.photoUrl ? (
                <Image
                  src={item.photoUrl}
                  alt={item.clientName}
                  width={44}
                  height={44}
                  unoptimized
                  className="h-11 w-11 rounded-full border border-[#d9cebb] object-cover"
                />
              ) : (
                <span className="flex h-11 w-11 items-center justify-center rounded-full bg-[#F27A35]/15 font-display text-sm font-bold text-[#c45516]">
                  {item.clientName.slice(0, 2).toUpperCase()}
                </span>
              )}
              <div>
                <p className="text-[14px] font-bold text-brand-navy">{item.clientName}</p>
                {item.role && <p className="text-[12px] text-[#6a7687]">{item.role}</p>}
              </div>
            </div>
          </article>
        ))}
      </div>
    </PageSection>
  );
}
