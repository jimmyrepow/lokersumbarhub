export function SectionHeading({
  label,
  title,
  description,
  centered = false,
  className = "",
}: {
  label: string;
  title: string;
  description?: string;
  centered?: boolean;
  className?: string;
}) {
  return (
    <div className={`${centered ? "mx-auto max-w-2xl text-center" : ""} ${className}`.trim()}>
      <p className={`section-label ${centered ? "justify-center" : ""}`}>{label}</p>
      <h2 className="section-title mt-4">{title}</h2>
      {description && <p className={`section-desc ${centered ? "mx-auto" : ""}`}>{description}</p>}
    </div>
  );
}
