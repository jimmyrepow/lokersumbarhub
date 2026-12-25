import { Reveal } from "@/tugaskawan/components/ui/Reveal";

type PageSectionProps = {
  id?: string;
  tone?: "default" | "cream" | "header";
  className?: string;
  children: React.ReactNode;
};

export function PageSection({ id, tone = "default", className = "", children }: PageSectionProps) {
  const toneClass =
    tone === "cream"
      ? "bg-[#F7EBD2]"
      : tone === "header"
        ? "border-b border-[#e6dcc8] bg-[#F7EBD2]"
        : "";
  const padding = tone === "header" ? "py-16" : "py-20";

  return (
    <section id={id} className={`${toneClass} ${padding} ${className}`.trim()}>
      <div className="container-shell">
        <Reveal>{children}</Reveal>
      </div>
    </section>
  );
}
