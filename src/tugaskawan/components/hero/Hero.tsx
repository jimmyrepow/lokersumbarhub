import { HeroContent } from "@/tugaskawan/components/hero/HeroContent";
import { HeroPreview } from "@/tugaskawan/components/hero/HeroPreview";

export function Hero() {
  return (
    <section className="tk-hero relative overflow-hidden border-b">
      <div className="container-shell grid items-center gap-10 py-12 sm:py-16 lg:grid-cols-2 lg:py-20">
        <HeroContent />
        <HeroPreview />
      </div>
    </section>
  );
}
