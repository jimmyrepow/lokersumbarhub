"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useToast } from "@/components/ui/toast";
import type { User } from "@/lib/types";
import { formatShortDate } from "@/lib/utils";

type RoleOption = { code: string; name: string };

export function AdminUsersTable({ users, roles, currentAdminId }: { users: User[]; roles: RoleOption[]; currentAdminId: string }) {
  const { toast } = useToast();
  const router = useRouter();
  const [busy, setBusy] = useState<string | null>(null);

  async function update(userId: string, body: { status?: string; roleCode?: string }) {
    setBusy(userId);
    try {
      const res = await fetch("/api/admin/users", { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ userId, ...body }) });
      const json = await res.json().catch(() => ({ ok: false, error: `HTTP ${res.status}` }));
      if (!res.ok || !json.ok) throw new Error(json.error || `HTTP ${res.status}`);
      toast(json.data.message);
      router.refresh();
    } catch (err) {
      toast(err instanceof Error ? err.message : "Gagal memperbarui pengguna.", "error");
    } finally {
      setBusy(null);
    }
  }

  return (
    <div className="card-base overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full text-left text-xs">
          <thead className="bg-surface-soft text-[11px] font-bold uppercase tracking-wider text-ink-secondary">
            <tr><th className="px-5 py-3.5">Pengguna</th><th className="px-5 py-3.5">Kontak & Telegram</th><th className="px-5 py-3.5">Peran</th><th className="px-5 py-3.5">Status</th><th className="px-5 py-3.5">Daftar</th><th className="px-5 py-3.5 text-right">Aksi</th></tr>
          </thead>
          <tbody className="divide-y divide-line">
            {users.map((u) => (
              <tr key={u.id} className="hover:bg-surface-soft/50">
                <td className="px-5 py-4">
                  <p className="font-bold text-brand-navy">{u.fullName || u.username || u.email || "Pengguna"}</p>
                  <p className="mt-0.5 text-ink-secondary">{u.email || "Tanpa email"}{u.lastLoginAt ? ` · Masuk ${formatShortDate(u.lastLoginAt)}` : ""}</p>
                </td>
                <td className="px-5 py-4">
                  <p className="font-semibold text-ink">{u.phone || "-"}</p>
                  <p className="mt-0.5 text-ink-secondary">
                    {u.telegramUsername ? `@${u.telegramUsername}` : u.telegramId ? `ID ${u.telegramId}` : u.id === currentAdminId ? "Admin" : "-"}
                    {u.telegramVerified ? " · Terverifikasi" : ""}
                  </p>
                </td>
                <td className="px-5 py-4">
                  <select
                    value={u.roleCode || u.role}
                    disabled={busy === u.id || u.id === currentAdminId}
                    onChange={(e) => update(u.id, { roleCode: e.target.value })}
                    className="rounded-lg border border-line bg-white px-2 py-1.5 font-semibold text-brand-navy disabled:opacity-60"
                  >
                    {roles.map((role) => <option key={role.code} value={role.code}>{role.name}</option>)}
                  </select>
                </td>
                <td className="px-5 py-4">
                  <span className={`inline-flex rounded-lg px-2.5 py-1 text-[11px] font-semibold ${u.status === "active" ? "bg-[#E7F7F0] text-success" : u.status === "suspended" ? "bg-[#FDECEE] text-danger" : "bg-[#FEF3C7] text-[#B45309]"}`}>
                    {u.status === "active" ? "Aktif" : u.status === "suspended" ? "Ditangguhkan" : "Pending"}
                  </span>
                </td>
                <td className="px-5 py-4 whitespace-nowrap text-ink-secondary">{formatShortDate(u.createdAt)}</td>
                <td className="px-5 py-4 text-right">
                  {u.id !== currentAdminId && (
                    <button
                      disabled={busy === u.id}
                      onClick={() => update(u.id, { status: u.status === "active" ? "suspended" : "active" })}
                      className={`rounded-lg border px-2.5 py-1.5 font-semibold ${u.status === "active" ? "border-danger/30 text-danger hover:bg-danger/10" : "border-success/30 text-success hover:bg-success/10"}`}
                    >
                      {u.status === "active" ? "Tangguhkan" : "Aktifkan"}
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
