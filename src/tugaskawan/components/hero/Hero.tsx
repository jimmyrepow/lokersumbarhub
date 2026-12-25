import { HeroContent } from "@/tugaskawan/components/hero/HeroContent";
import { HeroPreview } from "@/tugaskawan/components/hero/HeroPreview";

export function Hero() {
  return (
    <section className="tk-hero relative overflow-hidden border-b">
      <div className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-[#FFC83D]/25 blur-3xl" />
      <div className="pointer-events-none absolute -left-16 bottom-0 h-56 w-56 rounded-full bg-[#F27A35]/10 blur-3xl" />
      <div className="container-shell grid items-center gap-12 py-16 lg:grid-cols-2 lg:py-24">
        <HeroContent />
        <HeroPreview />
      </div>
    </section>
  );
}
