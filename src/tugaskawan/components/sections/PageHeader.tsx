import Link from "next/link";
import { PageSection } from "@/tugaskawan/components/ui/PageSection";

export function PageHeader({
  label,
  title,
  description,
  cta,
}: {
  label: string;
  title: string;
  description: string;
  cta: { label: string; href: string };
}) {
  return (
    <PageSection tone="header">
      <div className="flex flex-wrap items-end justify-between gap-6">
        <div>
          <p className="section-label">{label}</p>
          <h1 className="mt-4 font-display text-4xl font-bold tracking-tight text-brand-navy sm:text-5xl">
            {title}
          </h1>
          <p className="section-desc">{description}</p>
        </div>
        <Link href={cta.href} className="btn-primary">
          {cta.label} <span aria-hidden>→</span>
        </Link>
      </div>
    </PageSection>
  );
}
