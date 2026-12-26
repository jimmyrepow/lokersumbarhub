export const dynamic = "force-dynamic";

import { requirePageUser } from "@/lib/auth";
import {getDb, preloadDb } from "@/lib/db";
import { CvBuilder } from "@/components/dashboard/cv-builder";
import type { JobSeekerProfile } from "@/lib/types";

export default async function CvBuilderPage() {
  await preloadDb();
  const user = await requirePageUser(["job_seeker"]);
  const profile = getDb().profiles.find((p) => p.userId === user.id) ?? {
    userId: user.id,
    fullName: "",
    phone: "",
    address: "",
    city: "",
    education: [],
    experience: [],
    skills: [],
    certifications: [],
    preferredCategories: [],
    preferredLocations: [],
    updatedAt: new Date().toISOString(),
  } satisfies JobSeekerProfile;
  return (
    <div className="space-y-5">
      <div>
        <h2 className="font-heading text-lg font-bold text-brand-navy">CV Builder</h2>
        <p className="mt-1 text-sm text-ink-secondary">Buat CV rapi dan profesional, lalu cetak atau simpan sebagai PDF melalui dialog cetak.</p>
      </div>
      <CvBuilder profile={profile} email={user.email} />
    </div>
  );
}
