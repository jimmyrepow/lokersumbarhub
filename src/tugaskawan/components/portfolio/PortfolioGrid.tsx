"use client";
import { useState } from "react";
import { PortfolioCard } from "@/tugaskawan/components/portfolio/PortfolioCard";
import { PortfolioFilter } from "@/tugaskawan/components/portfolio/PortfolioFilter";
import { PortfolioModal } from "@/tugaskawan/components/portfolio/PortfolioModal";
import { portfolio } from "@/tugaskawan/data/portfolio";
import type { PortfolioCategoryKey, PortfolioItem } from "@/tugaskawan/types/content";

export function PortfolioGrid({
  limit,
  showFilter = false,
  items = portfolio,
}: {
  limit?: number;
  showFilter?: boolean;
  items?: PortfolioItem[];
}) {
  const [filter, setFilter] = useState<PortfolioCategoryKey>("all");
  const [active, setActive] = useState<PortfolioItem | null>(null);
  const filtered = filter === "all" ? items : items.filter((item) => item.category === filter);
  const list = limit ? filtered.slice(0, limit) : filtered;

  return (
    <div>
      {showFilter && <PortfolioFilter active={filter} onChange={setFilter} />}
      <p className="mb-4 text-center text-sm text-[#6a7687]">
        Menampilkan {list.length} contoh project.
      </p>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {list.map((item) => (
          <PortfolioCard
            key={item.slug}
            item={item}
            onOpen={showFilter ? setActive : undefined}
          />
        ))}
      </div>
      {active && <PortfolioModal item={active} onClose={() => setActive(null)} />}
    </div>
  );
}
