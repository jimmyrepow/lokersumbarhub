import { BadgeCheck, FlaskConical } from "lucide-react";
import { cn } from "@/lib/utils";

type BadgeProps = {
  children: React.ReactNode;
  variant?: "primary" | "orange" | "success" | "neutral" | "danger" | "warning";
  className?: string;
  title?: string;
};

const variants = {
  primary: "bg-brand-soft text-brand-primary",
  orange: "bg-[#FEF3C7] text-[#B45309]",
  success: "bg-[#E7F7F0] text-success",
  neutral: "bg-surface-soft text-ink-secondary",
  danger: "bg-[#FDECEE] text-danger",
  warning: "bg-[#FEF6E7] text-[#B45309]",
};

export function Badge({ children, variant = "neutral", className, title }: BadgeProps) {
  return (
    <span
      title={title}
      className={cn(
        "inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-[11px] font-semibold leading-none",
        variants[variant],
        className
      )}
    >
      {children}
    </span>
  );
}

export function DemoBadge({ className }: { className?: string }) {
  return (
    <Badge variant="warning" className={className} title="Data contoh untuk demonstrasi, bukan lowongan sungguhan">
      <FlaskConical className="h-3 w-3" />
      Data Demo
    </Badge>
  );
}

export function VerifiedBadge({ className }: { className?: string }) {
  return (
    <Badge variant="success" className={className}>
      <BadgeCheck className="h-3.5 w-3.5" />
      Terverifikasi
    </Badge>
  );
}
