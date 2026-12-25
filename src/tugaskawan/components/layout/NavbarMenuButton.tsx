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
      className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-[#d9cebb] text-brand-navy lg:hidden"
      onClick={onToggle}
      aria-label={open ? "Tutup menu" : "Buka menu"}
      aria-expanded={open}
      aria-controls="navigasi-tugaskawan"
    >
      <MenuIcon open={open} />
    </button>
  );
}
