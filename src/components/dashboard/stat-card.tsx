import type { LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";

export function StatCard({ label, value, icon: Icon, hint, accent = "primary" }: { label: string; value: number | string; icon: LucideIcon; hint?: string; accent?: "primary" | "orange" | "success" | "danger" }) {
  const colors = {
    primary: "bg-brand-soft text-brand-primary",
    orange: "bg-[#FEF3C7] text-[#B45309]",
    success: "bg-[#E7F7F0] text-success",
    danger: "bg-[#FDECEE] text-danger",
  };
  return (
    <div className="card-base p-5">
      <div className="flex items-center justify-between">
        <div className={cn("flex h-10 w-10 items-center justify-center rounded-xl", colors[accent])}>
          <Icon className="h-5 w-5" />
        </div>
      </div>
      <p className="mt-4 font-sans text-2xl font-semibold tabular-nums text-brand-navy">{value}</p>
      <p className="mt-0.5 text-xs font-semibold text-ink-secondary">{label}</p>
      {hint && <p className="mt-1 text-[11px] text-ink-muted">{hint}</p>}
    </div>
  );
}
