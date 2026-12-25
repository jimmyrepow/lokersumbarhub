import Link from "next/link";
import { FlaskConical } from "lucide-react";
import { getDb } from "@/lib/db";

export function DemoBanner() {
  const { settings } = getDb();
  if (!settings.demoBanner) return null;
  return (
    <div className="bg-[#FFF7E6] border-b border-[#F6D99B]">
      <div className="container-main flex flex-wrap items-center justify-center gap-x-2 gap-y-1 py-2 text-center text-xs text-[#8A5A00]">
        <FlaskConical className="h-3.5 w-3.5 shrink-0" />
        <span>
          <strong>Mode Demo:</strong> perusahaan, lowongan, dan statistik saat ini merupakan data contoh untuk pengujian tampilan. Belum ada lowongan sungguhan yang dipublikasikan.
        </span>
        <Link href="/tentang" className="font-semibold underline underline-offset-2 hover:text-brand-primary">Pelajari selengkapnya</Link>
      </div>
    </div>
  );
}
