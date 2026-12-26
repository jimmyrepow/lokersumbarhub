import { Inbox } from "lucide-react";
import Link from "next/link";
import Image from "next/image";

type EmptyStateProps = {
  title: string;
  description: string;
  illustration?: { src: string; alt: string };
  actionLabel?: string;
  actionHref?: string;
  onAction?: () => void;
};

export function EmptyState({ title, description, illustration, actionLabel, actionHref, onAction }: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center justify-center rounded-card border border-dashed border-line bg-surface-soft/60 px-6 py-14 text-center">
      {illustration ? (
        <Image
          src={illustration.src}
          alt={illustration.alt}
          width={240}
          height={160}
          sizes="240px"
          className="mb-4 h-auto max-h-36 w-auto max-w-[240px] object-contain"
        />
      ) : (
        <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-brand-soft text-brand-primary">
          <Inbox className="h-7 w-7" />
        </div>
      )}
      <h3 className="font-heading text-base font-bold text-brand-navy">{title}</h3>
      <p className="mt-2 max-w-md text-sm leading-relaxed text-ink-secondary">{description}</p>
      {actionLabel && actionHref && (
        <Link href={actionHref} className="btn-primary mt-5">
          {actionLabel}
        </Link>
      )}
      {actionLabel && onAction && (
        <button onClick={onAction} className="btn-outline mt-5">
          {actionLabel}
        </button>
      )}
    </div>
  );
}
