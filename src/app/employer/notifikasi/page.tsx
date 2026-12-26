export const dynamic = "force-dynamic";

import { requirePageUser } from "@/lib/auth";
import {getDb, preloadDb } from "@/lib/db";
import { NotificationList } from "@/components/dashboard/notification-list";

export default async function EmployerNotificationsPage() {
  await preloadDb();
  const user = await requirePageUser(["employer"]);
  const notifications = getDb().notifications.filter((n) => n.userId === user.id).sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  return (
    <div className="space-y-5">
      <div>
        <h2 className="font-heading text-lg font-bold text-brand-navy">Notifikasi</h2>
        <p className="mt-1 text-sm text-ink-secondary">Pembaruan verifikasi, moderasi lowongan, dan lamaran masuk.</p>
      </div>
      <NotificationList initialNotifications={notifications} />
    </div>
  );
}
