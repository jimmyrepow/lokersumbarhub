import { portfolioCategories } from "@/tugaskawan/data/services";
import type { PortfolioCategoryKey } from "@/tugaskawan/types/content";

export function PortfolioFilter({
  active,
  onChange,
}: {
  active: PortfolioCategoryKey;
  onChange: (key: PortfolioCategoryKey) => void;
}) {
  return (
    <div className="mb-6 flex flex-wrap justify-center gap-2">
      {portfolioCategories.map((category) => (
        <button
          key={category.key}
          onClick={() => onChange(category.key)}
          className={`rounded-full px-4 py-2 text-sm font-semibold transition ${
            active === category.key
              ? "bg-brand-navy text-[#FFF5DF]"
              : "border border-[#d9cebb] bg-white/70 text-brand-navy hover:border-brand-navy"
          }`}
        >
          {category.label}
        </button>
      ))}
    </div>
  );
}
