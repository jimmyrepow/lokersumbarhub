import { links } from "@/tugaskawan/config/links";
import { pricingPlans } from "@/tugaskawan/data/layanan";
import { CheckIcon, InfoIcon } from "@/tugaskawan/components/ui/icons";
import { PageSection } from "@/tugaskawan/components/ui/PageSection";
import { SectionHeading } from "@/tugaskawan/components/ui/SectionHeading";
import { TextLink } from "@/tugaskawan/components/ui/TextLink";

export function PricingSection() {
  return (
    <PageSection id="harga">
      <SectionHeading
        centered
        label="Estimasi biaya"
        title="Menyesuaikan kebutuhan"
        description="Belum ada angka tetap agar estimasi bisa dibuat lebih tepat setelah detail pekerjaan jelas."
      />
      <div className="mt-10 grid gap-4 md:grid-cols-3">
        {pricingPlans.map((plan) => (
          <article
            key={plan.num}
            className={`card p-6 ${
              plan.highlighted ? "border-[#F27A35]/50 bg-[#fffaf2]" : ""
            }`}
          >
            <span className="font-display text-sm font-bold text-[#F27A35]">{plan.num}</span>
            <h3 className="mt-3 font-display text-xl font-bold text-brand-navy">{plan.title}</h3>
            <p className="mt-2 font-display text-2xl font-bold text-brand-navy">Menyesuaikan</p>
            <p className="mt-2 text-[14px] leading-7 text-[#6a7687]">{plan.description}</p>
            <ul className="mt-4 space-y-2">
              {plan.points.map((point) => (
                <li key={point} className="flex gap-2 text-[14px] text-[#425168]">
                  <CheckIcon className="mt-0.5 h-4 w-4 flex-none text-[#F27A35]" />
                  {point}
                </li>
              ))}
            </ul>
            <TextLink href={links.consultation} className="mt-6">
              Konsultasi
            </TextLink>
          </article>
        ))}
      </div>
      <div className="mt-6 flex gap-3 rounded-xl border border-[#eadfca] bg-[#fffaf0] p-4 text-[14px] leading-7 text-[#556277]">
        <InfoIcon className="mt-1 h-5 w-5 flex-none text-[#c45516]" />
        <span>
          Biaya, waktu, dan cakupan revisi disepakati bersama setelah Anda menjelaskan kebutuhan.
          Tidak ada angka tetap yang berlaku untuk semua project.
        </span>
      </div>
    </PageSection>
  );
}
