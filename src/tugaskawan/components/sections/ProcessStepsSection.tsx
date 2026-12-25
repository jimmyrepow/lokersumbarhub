import Link from "next/link";
import { links } from "@/tugaskawan/config/links";
import { processSteps } from "@/tugaskawan/data/home";
import { PageSection } from "@/tugaskawan/components/ui/PageSection";
import { SectionHeading } from "@/tugaskawan/components/ui/SectionHeading";

export function ProcessStepsSection() {
  return (
    <PageSection id="alur" tone="cream">
      <SectionHeading
        centered
        label="Cara pemesanan"
        title="Lima langkah, tanpa ribet"
        description="Dari pertama kontak sampai file dikirim, alurnya sengaja dibuat sederhana."
      />
      <div className="mt-10 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {processSteps.map((step) => (
          <article key={step.num} className="card p-6">
            <span className="font-display text-sm font-bold text-[#F27A35]">{step.num}</span>
            <h3 className="mt-3 font-display text-xl font-bold text-brand-navy">{step.title}</h3>
            <p className="mt-2 text-[15px] leading-7 text-[#556277]">{step.description}</p>
          </article>
        ))}
        <article className="card flex flex-col justify-center bg-brand-navy p-6 text-[#FFF5DF]">
          <span className="font-display text-sm font-bold text-[#FFC83D]">Siap mulai?</span>
          <h3 className="mt-3 font-display text-xl font-bold">Mulai dari form</h3>
          <p className="mt-2 text-[15px] leading-7 text-[#FFF5DF]/75">
            Tulis kebutuhan Anda di form di bawah, lalu lanjutkan via WA / Instagram.
          </p>
          <Link
            href={links.consultation}
            className="btn-primary mt-5 self-start !bg-[#FFC83D] !text-brand-navy"
          >
            Buka Form Konsultasi
          </Link>
        </article>
      </div>
    </PageSection>
  );
}
