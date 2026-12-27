import Image from "next/image";
import { homeBenefits } from "@/tugaskawan/data/home";
import { CheckIcon } from "@/tugaskawan/components/ui/icons";
import { PageSection } from "@/tugaskawan/components/ui/PageSection";
import { SectionHeading } from "@/tugaskawan/components/ui/SectionHeading";

export function BenefitsSection() {
  return (
    <PageSection>
      <SectionHeading centered label="Kenapa TugasKawan" title="Ringkas, jelas, bisa diikuti" />
      <div className="tk-illus-frame mx-auto mt-8 max-w-2xl rounded-2xl border border-line bg-[#F5F9FF] p-3 sm:p-4">
        <Image
          src="/images/sumbarhub/digital-ecosystem-community-illustration.webp"
          alt="Komunitas akademik dan kreatif berkolaborasi dalam ekosistem digital"
          width={1400}
          height={788}
          sizes="(max-width: 768px) 92vw, 672px"
          className="h-auto w-full object-contain"
        />
      </div>
      <div className="mt-10 grid gap-6 text-center md:grid-cols-3">
        {homeBenefits.map((benefit) => (
          <article key={benefit.title} className="px-4">
            <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-[#F27A35]/12 text-[#d9651f]">
              <CheckIcon className="h-[22px] w-[22px]" strokeWidth={2} />
            </div>
            <h3 className="font-display text-xl font-bold text-brand-navy">{benefit.title}</h3>
            <p className="mt-2 text-[15px] leading-7 text-[#556277]">{benefit.description}</p>
          </article>
        ))}
      </div>
    </PageSection>
  );
}
