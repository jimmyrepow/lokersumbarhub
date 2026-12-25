import Link from "next/link";
import { Wrench } from "lucide-react";
import { DemoBanner } from "@/components/layout/demo-banner";
import { Footer } from "@/components/layout/footer";
import { Navbar } from "@/components/layout/navbar";
import { getCurrentUser } from "@/lib/auth";
import { getDb } from "@/lib/db";

export async function SiteShell({ children }: { children: React.ReactNode }) {
  const { settings } = getDb();
  if (settings.maintenanceMode) {
    const user = await getCurrentUser();
    if (!user || user.role !== "admin") {
      return (
        <div className="sh-theme">
          <main className="flex min-h-screen flex-col items-center justify-center bg-surface-soft px-4 text-center">
            <div className="card-base w-full max-w-md p-8">
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-brand-soft text-brand-primary">
                <Wrench className="h-7 w-7" />
              </div>
              <h1 className="mt-5 font-heading text-2xl font-extrabold text-brand-navy">Sedang Dalam Perawatan</h1>
              <p className="mt-2 text-sm leading-relaxed text-ink-secondary">
                {settings.siteName} sedang melakukan pembaruan sistem. Silakan kembali beberapa saat lagi.
              </p>
              <Link href="/login" className="btn-outline mt-6 w-full">Masuk sebagai Admin</Link>
            </div>
          </main>
        </div>
      );
    }
  }

  return (
    <div className="sh-theme">
      <DemoBanner />
      <Navbar />
      <main id="konten-utama" className="flex-1">{children}</main>
      <Footer />
    </div>
  );
}
