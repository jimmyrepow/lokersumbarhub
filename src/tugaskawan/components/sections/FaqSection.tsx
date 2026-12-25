import { FaqList } from "@/tugaskawan/components/faq/FaqList";
import { PageSection } from "@/tugaskawan/components/ui/PageSection";
import { SectionHeading } from "@/tugaskawan/components/ui/SectionHeading";
import { TextLink } from "@/tugaskawan/components/ui/TextLink";

export function FaqSection({
  id,
  tone,
  label,
  title,
  description,
  link,
  limit,
}: {
  id: string;
  tone: "default" | "cream";
  label: string;
  title: string;
  description: string;
  link: { href: string; label: string };
  limit?: number;
}) {
  return (
    <PageSection id={id} tone={tone}>
      <div className="grid gap-10 lg:grid-cols-[0.9fr_1.1fr]">
        <div>
          <SectionHeading label={label} title={title} description={description} />
          <TextLink href={link.href} className="mt-5">
            {link.label}
          </TextLink>
        </div>
        <FaqList limit={limit} />
      </div>
    </PageSection>
  );
}
