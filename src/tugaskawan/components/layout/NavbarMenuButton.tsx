import { MenuIcon } from "@/tugaskawan/components/ui/icons";

export function NavbarMenuButton({
  open,
  onToggle,
}: {
  open: boolean;
  onToggle: () => void;
}) {
  return (
    <button
      type="button"
      className="inline-flex h-11 w-11 items-center justify-center rounded-xl border border-line text-brand-navy transition-colors hover:border-brand-primary hover:text-brand-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-primary lg:hidden"
      onClick={onToggle}
      aria-label={open ? "Tutup menu" : "Buka menu"}
      aria-expanded={open}
      aria-controls="navigasi-tugaskawan"
    >
      <MenuIcon open={open} />
    </button>
  );
}
