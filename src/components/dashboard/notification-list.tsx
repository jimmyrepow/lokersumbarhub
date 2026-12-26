"use client";

import { useState } from "react";
import Link from "next/link";
import { Bell, CheckCheck } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { EmptyState } from "@/components/ui/empty-state";
import { useToast } from "@/components/ui/toast";
import type { Notification } from "@/lib/types";
import { timeAgo } from "@/lib/utils";

export function NotificationList({ initialNotifications }: { initialNotifications: Notification[] }) {
  const { toast } = useToast();
  const [items, setItems] = useState(initialNotifications);
  const [busy, setBusy] = useState(false);

  async function markAll() {
    setBusy(true);
    try {
      const res = await fetch("/api/notifications", { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ markAll: true }) });
      const json = await res.json();
      if (!json.ok) throw new Error(json.error || "Gagal memperbarui notifikasi.");
      setItems((prev) => prev.map((n) => ({ ...n, read: true })));
      toast("Semua notifikasi ditandai sudah dibaca.");
    } catch (err) {
      toast(err instanceof Error ? err.message : "Gagal memperbarui notifikasi.", "error");
    } finally {
      setBusy(false);
    }
  }

  async function markOne(id: string) {
    try {
      const res = await fetch("/api/notifications", { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ id }) });
      const json = await res.json();
      if (!json.ok) return;
      setItems((prev) => prev.map((n) => (n.id === id ? { ...n, read: true } : n)));
    } catch {
      // Opening the link still works even if marking as read fails.
    }
  }

  return (
    <div className="card-base overflow-hidden">
      <div className="flex items-center justify-between border-b border-line px-5 py-4">
        <h2 className="font-heading text-base font-bold text-brand-navy">Notifikasi</h2>
        {items.some((n) => !n.read) && (
          <button onClick={markAll} disabled={busy} className="inline-flex items-center gap-1.5 text-xs font-semibold text-brand-primary hover:underline">
            <CheckCheck className="h-4 w-4" /> Tandai semua dibaca
          </button>
        )}
      </div>
      {items.length === 0 ? (
        <div className="p-6">
          <EmptyState
            title="Belum ada notifikasi"
            description="Notifikasi tentang lamaran, lowongan baru, dan status akun akan muncul di sini."
            illustration={{
              src: "/images/sumbarhub/muted-bell-notification-illustration.webp",
              alt: "Lonceng notifikasi belum menerima pemberitahuan",
            }}
          />
        </div>
      ) : (
        <div className="divide-y divide-line">
          {items.map((n) => (
            <div key={n.id} className={`flex items-start gap-3.5 px-5 py-4 ${n.read ? "bg-white" : "bg-brand-pale/60"}`}>
              <div className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${n.read ? "bg-surface-soft text-ink-muted" : "bg-brand-soft text-brand-primary"}`}>
                <Bell className="h-4 w-4" />
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <p className="text-sm font-bold text-brand-navy">{n.title}</p>
                  {!n.read && <Badge variant="primary">Baru</Badge>}
                </div>
                <p className="mt-1 text-xs leading-relaxed text-ink-secondary">{n.message}</p>
                <div className="mt-2 flex items-center gap-3 text-[11px] text-ink-muted">
                  <span>{timeAgo(n.createdAt)}</span>
                  {n.link && (
                    <Link href={n.link} onClick={() => !n.read && markOne(n.id)} className="font-semibold text-brand-primary hover:underline">Buka</Link>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
