import Link from "next/link";
import Image from "next/image";
import { PageSection } from "@/tugaskawan/components/ui/PageSection";

export function PageHeader({
  label,
  title,
  description,
  cta,
  illustration,
}: {
  label: string;
  title: string;
  description: string;
  cta: { label: string; href: string };
  illustration?: { src: string; alt: string };
}) {
  return (
    <PageSection tone="header">
      <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
        <div className="max-w-4xl">
          <p className="section-label">{label}</p>
          <h1 className="mt-4 font-display text-4xl font-bold tracking-tight text-brand-navy sm:text-5xl">
            {title}
          </h1>
          <p className="section-desc">{description}</p>
        </div>
        <div className="flex shrink-0 flex-col items-center gap-4 lg:w-64">
          {illustration && (
            <div className="tk-illus-frame rounded-2xl border border-line bg-[#F5F9FF] p-3">
              <Image
                src={illustration.src}
                alt={illustration.alt}
                width={300}
                height={169}
                sizes="(max-width: 1024px) 220px, 256px"
                className="h-auto w-56 object-contain lg:w-64"
              />
            </div>
          )}
          <Link href={cta.href} className="btn-primary">
            {cta.label} <span aria-hidden>→</span>
          </Link>
        </div>
      </div>
    </PageSection>
  );
}
