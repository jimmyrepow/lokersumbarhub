import { ServiceCard } from "@/tugaskawan/components/services/ServiceCard";
import { services } from "@/tugaskawan/data/services";

export function ServiceCards({
  compact = false,
  limit,
}: {
  compact?: boolean;
  limit?: number;
}) {
  const list = limit ? services.slice(0, limit) : services;

  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {list.map((service) => (
        <ServiceCard key={service.slug} service={service} compact={compact} />
      ))}
    </div>
  );
}
