import { requirePageUser } from "@/lib/auth";
import { SettingsForm } from "@/components/dashboard/settings-form";
import { getRoleLabel } from "@/lib/loker-accounts";

export default async function EmployerSettingsPage() {
  const user = await requirePageUser(["employer"]);
  const roleLabel = await getRoleLabel(user.roleCode);
  return (
    <div className="space-y-5">
      <div>
        <h2 className="font-heading text-lg font-bold text-brand-navy">Pengaturan Akun</h2>
        <p className="mt-1 text-sm text-ink-secondary">Kelola keamanan akun perusahaan Anda.</p>
      </div>
      <SettingsForm email={user.email} role={user.role} roleLabel={roleLabel} phone={user.phone} telegramId={user.telegramId} hasPassword={Boolean(user.passwordHash)} />
    </div>
  );
}
