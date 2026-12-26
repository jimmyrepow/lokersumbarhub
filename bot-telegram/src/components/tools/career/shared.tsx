"use client";

import { useState } from "react";
import { Check, Copy, FileDown, FileSpreadsheet, FileText, type LucideIcon } from "lucide-react";
import { useToast } from "@/components/ui/toast";
import { cn } from "@/lib/utils";

export function PanelHeader({ icon: Icon, title, description }: { icon: LucideIcon; title: string; description: string }) {
  return (
    <div className="mb-6 flex gap-3.5">
      <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-brand-soft text-brand-primary">
        <Icon className="h-5 w-5" />
      </span>
      <div className="min-w-0">
        <h2 className="font-heading text-xl font-bold text-brand-navy sm:text-2xl">{title}</h2>
        <p className="mt-1 text-sm leading-relaxed text-ink-secondary">{description}</p>
      </div>
    </div>
  );
}

export function Field({
  label,
  value,
  onChange,
  placeholder,
  multiline = false,
  optional = false,
  hint,
  type = "text",
  id,
  className,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  multiline?: boolean;
  optional?: boolean;
  hint?: string;
  type?: string;
  id?: string;
  className?: string;
}) {
  const fieldId = id ?? `field-${label.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`;
  return (
    <div className={className}>
      <label className="label-base" htmlFor={fieldId}>
        {label}
        {optional && <span className="ml-1 text-xs font-normal text-ink-muted">(opsional)</span>}
      </label>
      {multiline ? (
        <textarea
          id={fieldId}
          value={value}
          onChange={(event) => onChange(event.target.value)}
          className="input-base min-h-24 resize-y leading-relaxed"
          placeholder={placeholder}
        />
      ) : (
        <input
          id={fieldId}
          type={type}
          value={value}
          onChange={(event) => onChange(event.target.value)}
          className="input-base"
          placeholder={placeholder}
        />
      )}
      {hint && <p className="mt-1.5 text-xs leading-relaxed text-ink-muted">{hint}</p>}
    </div>
  );
}

export function SelectField({
  label,
  value,
  onChange,
  options,
  id,
  hint,
  className,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  options: Array<{ value: string; label: string }>;
  id?: string;
  hint?: string;
  className?: string;
}) {
  const fieldId = id ?? `select-${label.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`;
  return (
    <div className={className}>
      <label className="label-base" htmlFor={fieldId}>
        {label}
      </label>
      <select id={fieldId} value={value} onChange={(event) => onChange(event.target.value)} className="input-base">
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
      {hint && <p className="mt-1.5 text-xs leading-relaxed text-ink-muted">{hint}</p>}
    </div>
  );
}

export function CheckRow({
  checked,
  onChange,
  label,
}: {
  checked: boolean;
  onChange: (checked: boolean) => void;
  label: string;
}) {
  return (
    <label className="flex cursor-pointer items-start gap-2.5 text-sm leading-relaxed text-ink">
      <input
        type="checkbox"
        checked={checked}
        onChange={(event) => onChange(event.target.checked)}
        className="mt-1 h-4 w-4 shrink-0 rounded border-line"
      />
      <span>{label}</span>
    </label>
  );
}

export function CopyButton({ value, onCopied }: { value: string; onCopied?: () => void }) {
  const { toast } = useToast();
  const [copied, setCopied] = useState(false);

  async function copy() {
    if (!value.trim()) {
      toast("Belum ada teks untuk disalin.", "error");
      return;
    }
    try {
      await navigator.clipboard.writeText(value);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
      onCopied?.();
      toast("Teks disalin ke clipboard.", "success");
    } catch {
      toast("Tidak dapat menyalin otomatis. Silakan pilih teks secara manual.", "error");
    }
  }

  return (
    <button type="button" onClick={copy} className="btn-outline px-3.5 py-2 text-xs">
      {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
      {copied ? "Tersalin" : "Salin"}
    </button>
  );
}

export function DownloadButtons({
  onPdf,
  onWord,
  onCsv,
  disabled = false,
  className,
}: {
  onPdf?: () => void;
  onWord?: () => void;
  onCsv?: () => void;
  disabled?: boolean;
  className?: string;
}) {
  return (
    <div className={cn("flex flex-wrap gap-2", className)}>
      {onPdf && (
        <button type="button" onClick={onPdf} disabled={disabled} className="btn-primary px-4 py-2.5 text-xs">
          <FileDown className="h-4 w-4" /> Unduh PDF
        </button>
      )}
      {onWord && (
        <button type="button" onClick={onWord} disabled={disabled} className="btn-outline px-4 py-2.5 text-xs">
          <FileText className="h-4 w-4" /> Unduh Word
        </button>
      )}
      {onCsv && (
        <button type="button" onClick={onCsv} disabled={disabled} className="btn-outline px-4 py-2.5 text-xs">
          <FileSpreadsheet className="h-4 w-4" /> Unduh CSV
        </button>
      )}
    </div>
  );
}

export function ToolEmptyState({ icon: Icon, text }: { icon: LucideIcon; text: string }) {
  return (
    <div className="flex min-h-56 flex-col items-center justify-center px-5 text-center">
      <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-surface-soft text-ink-muted">
        <Icon className="h-5 w-5" />
      </span>
      <p className="mt-4 max-w-xs text-sm leading-relaxed text-ink-secondary">{text}</p>
    </div>
  );
}

export function LocalSaveNote({ text = "Data diproses dan disimpan di perangkat ini." }: { text?: string }) {
  return <p className="text-xs leading-relaxed text-ink-muted">{text}</p>;
}

export function InfoNote({ children }: { children: React.ReactNode }) {
  return <p className="rounded-xl bg-surface-soft p-4 text-xs leading-relaxed text-ink-secondary">{children}</p>;
}

export function formatRupiah(value: number) {
  return new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR", maximumFractionDigits: 0 }).format(
    Number.isFinite(value) ? value : 0,
  );
}

export function todayIso() {
  const now = new Date();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  return `${now.getFullYear()}-${month}-${day}`;
}

export function formatDateId(iso: string, options: Intl.DateTimeFormatOptions = { day: "numeric", month: "long", year: "numeric" }) {
  if (!iso) return "";
  const date = new Date(`${iso}T00:00:00`);
  if (Number.isNaN(date.getTime())) return iso;
  return date.toLocaleDateString("id-ID", options);
}

export function readStorage<T>(key: string, fallback: T): T {
  if (typeof window === "undefined") return fallback;
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export function writeStorage(key: string, value: unknown) {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Keep the tool usable when persistent browser storage is unavailable.
  }
}
