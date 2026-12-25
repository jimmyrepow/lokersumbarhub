"use client";
import { useState } from "react";
import { FaqAccordionItem } from "@/tugaskawan/components/faq/FaqAccordionItem";
import { faqs } from "@/tugaskawan/data/faqs";

export function FaqList({ limit }: { limit?: number }) {
  const list = limit ? faqs.slice(0, limit) : faqs;
  const [open, setOpen] = useState<number | null>(0);

  return (
    <div className="space-y-3">
      {list.map((item, index) => (
        <FaqAccordionItem
          key={item.q}
          item={item}
          isOpen={open === index}
          onToggle={() => setOpen(open === index ? null : index)}
        />
      ))}
    </div>
  );
}
