"use client";
import { ChevronDownIcon } from "@/tugaskawan/components/ui/icons";
import type { FaqItem } from "@/tugaskawan/types/content";

export function FaqAccordionItem({
  item,
  isOpen,
  onToggle,
}: {
  item: FaqItem;
  isOpen: boolean;
  onToggle: () => void;
}) {
  return (
    <div className="card overflow-hidden">
      <button
        onClick={onToggle}
        className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left"
        aria-expanded={isOpen}
      >
        <span className="text-[15px] font-semibold text-brand-navy">{item.q}</span>
        <ChevronDownIcon
          className={`h-5 w-5 flex-none text-[#8a6a4a] transition-transform ${
            isOpen ? "rotate-180" : ""
          }`}
        />
      </button>
      {isOpen && (
        <div className="border-t border-[#efe6d4] px-5 py-4 text-[15px] leading-7 text-[#556277]">
          {item.a}
        </div>
      )}
    </div>
  );
}
