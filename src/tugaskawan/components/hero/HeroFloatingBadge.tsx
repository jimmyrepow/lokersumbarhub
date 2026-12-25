export function HeroFloatingBadge({
  label,
  title,
  position,
}: {
  label: string;
  title: string;
  position: "left" | "right";
}) {
  return (
    <div
      style={position === "right" ? { animationDelay: "1.2s" } : undefined}
      className={`jf-float absolute hidden rounded-xl border border-[#e6dcc8] bg-white px-4 py-3 shadow-soft sm:block ${
        position === "left" ? "-left-4 top-10" : "-right-2 bottom-10"
      }`}
    >
      <p className="text-[10px] font-bold tracking-wider text-[#8a6a2a] uppercase">{label}</p>
      <p className="mt-1 text-sm font-semibold text-brand-navy">{title}</p>
    </div>
  );
}
