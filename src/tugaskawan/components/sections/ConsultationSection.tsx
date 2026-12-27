import { Suspense } from "react";
import Image from "next/image";
import { ContactForm } from "@/tugaskawan/components/consultation/ContactForm";
import { consultationSectionCopy } from "@/tugaskawan/data/consultation";
import { PageSection } from "@/tugaskawan/components/ui/PageSection";
import { SectionHeading } from "@/tugaskawan/components/ui/SectionHeading";
import { getSiteProfile } from "@/tugaskawan/lib/services/profile";

export async function ConsultationSection({
  description = consultationSectionCopy.baseDescription,
  points = [],
}: {
  description?: string;
  points?: readonly string[];
}) {
  const profile = await getSiteProfile();
  return (
    <PageSection id="konsultasi" tone="cream">
      <div className="grid items-start gap-10 lg:grid-cols-[0.9fr_1.1fr]">
        <div>
          <SectionHeading
            label="Mulai diskusi"
            title="Siap memulai pekerjaan Anda?"
            description={description}
          />
          {points.length > 0 && (
            <div className="mt-6 space-y-3 text-[15px] text-[#425168]">
              {points.map((point) => (
                <p key={point} className="flex gap-3">
                  <span className="mt-1 h-2 w-2 rounded-full bg-[#F27A35]" />
                  {point}
                </p>
              ))}
            </div>
          )}
          <div className="tk-illus-frame mt-8 hidden max-w-sm rounded-2xl bg-[#F5F9FF] p-3 lg:block">
            <Image
              src="/images/sumbarhub/friendly-customer-support-illustration.webp"
              alt="Tim TugasKawan siap membantu kebutuhan akademik dan kreatif Anda"
              width={420}
              height={280}
              sizes="384px"
              className="h-auto w-full object-contain"
            />
          </div>
        </div>
        <Suspense fallback={<div className="card p-8 text-[#6a7687]">Memuat form...</div>}>
          <ContactForm profile={profile} />
        </Suspense>
      </div>
    </PageSection>
  );
}
