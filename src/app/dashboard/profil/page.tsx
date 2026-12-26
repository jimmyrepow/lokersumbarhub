export const dynamic = "force-dynamic";

import { requirePageUser } from "@/lib/auth";
import {getDb, preloadDb } from "@/lib/db";
import { ProfileForm } from "@/components/dashboard/profile-form";

export default async function ProfilePage() {
  await preloadDb();
  const user = await requirePageUser(["job_seeker"]);
  const profile = getDb().profiles.find((p) => p.userId === user.id) ?? null;
  return (
    <div className="space-y-5">
      <div>
        <h2 className="font-heading text-lg font-bold text-brand-navy">Profil Saya</h2>
        <p className="mt-1 text-sm text-ink-secondary">Lengkapi informasi diri, pendidikan, pengalaman, dan keterampilan Anda.</p>
      </div>
      <ProfileForm initialProfile={profile} fullName={profile?.fullName ?? ""} email={user.email} />
    </div>
  );
}
