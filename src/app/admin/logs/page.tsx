export const dynamic = "force-dynamic";

import {getDb, preloadDb } from "@/lib/db";
import { formatShortDate } from "@/lib/utils";

export default async function AdminLogsPage() {
  await preloadDb();
  const logs = getDb().adminLogs;
  return (
    <div className="space-y-5">
      <div>
        <h2 className="font-heading text-lg font-bold text-brand-navy">Audit Logs</h2>
        <p className="mt-1 text-sm text-ink-secondary">Catatan seluruh tindakan administratif untuk transparansi dan keamanan.</p>
      </div>
      <div className="card-base overflow-hidden">
        {logs.length === 0 ? (
          <p className="px-5 py-8 text-center text-xs text-ink-secondary">Belum ada aktivitas administrator tercatat.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-surface-soft text-[11px] font-bold uppercase tracking-wider text-ink-secondary">
                <tr><th className="px-5 py-3.5">Waktu</th><th className="px-5 py-3.5">Admin</th><th className="px-5 py-3.5">Tindakan</th><th className="px-5 py-3.5">Target</th><th className="px-5 py-3.5">Detail</th></tr>
              </thead>
              <tbody className="divide-y divide-line">
                {logs.map((log) => (
                  <tr key={log.id} className="hover:bg-surface-soft/50">
                    <td className="px-5 py-3.5 whitespace-nowrap text-ink-secondary">{formatShortDate(log.createdAt)}</td>
                    <td className="px-5 py-3.5 font-semibold text-brand-navy">{log.adminEmail}</td>
                    <td className="px-5 py-3.5 text-ink">{log.action}</td>
                    <td className="px-5 py-3.5 text-ink-secondary">{log.targetType}: {log.targetId}</td>
                    <td className="px-5 py-3.5 text-ink-secondary">{log.detail || "-"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
