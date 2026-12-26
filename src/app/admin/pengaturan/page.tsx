export const dynamic = "force-dynamic";

import {getDb, preloadDb } from "@/lib/db";
import { AdminSettingsForm } from "@/components/dashboard/admin-settings-form";

export default async function AdminSettingsPage() {
  await preloadDb();
  return (
    <div className="space-y-5">
      <div>
        <h2 className="font-heading text-lg font-bold text-brand-navy">Pengaturan Website</h2>
        <p className="mt-1 text-sm text-ink-secondary">Ubah identitas situs, konten beranda, dan mode platform.</p>
      </div>
      <AdminSettingsForm initial={getDb().settings} initialManifest={getDb().webManifest} />
    </div>
  );
}
