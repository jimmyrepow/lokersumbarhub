export const dynamic = "force-dynamic";

import { requirePageUser } from "@/lib/auth";
import {getDb, preloadDb } from "@/lib/db";
import { CvManager } from "@/components/dashboard/cv-manager";

export default async function CvPage() {
  await preloadDb();
  const user = await requirePageUser(["job_seeker"]);
  const resume = getDb().resumes.find((r) => r.userId === user.id) ?? null;
  return (
    <div className="space-y-5">
      <div>
        <h2 className="font-heading text-lg font-bold text-brand-navy">CV Saya</h2>
        <p className="mt-1 text-sm text-ink-secondary">Unggah CV PDF untuk melamar lowongan lebih cepat, atau buat CV profesional langsung di sini.</p>
      </div>
      <CvManager initialResume={resume} />
    </div>
  );
}
