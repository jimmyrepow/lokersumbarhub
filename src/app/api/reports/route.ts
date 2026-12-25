import { fail, getClientIp, handleError, ok, rateLimit, readJson } from "@/lib/api";
import { getCurrentUser } from "@/lib/auth";
import { getDb, mutateDb } from "@/lib/db";
import { reportSchema } from "@/lib/validations";

export async function POST(request: Request) {
  try {
    if (!rateLimit(`reports:${getClientIp(request)}`, 10, 60000)) return fail("Terlalu banyak laporan. Coba lagi nanti.", 429);
    const data = reportSchema.parse(await readJson(request));
    const user = await getCurrentUser();
    // Resolve a pasted job link to a known job/company when possible.
    let jobId = data.jobId || null;
    let companyId = data.companyId || null;
    if (!jobId && data.jobUrl) {
      const slug = data.jobUrl.split(/[?#]/)[0].split("/").filter(Boolean).pop();
      if (slug) {
        const job = getDb().jobs.find((j) => j.slug === slug || j.id === slug);
        if (job) {
          jobId = job.id;
          companyId = job.companyId;
        }
      }
    }
    const report = {
      id: `rpt-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      jobId,
      companyId,
      reporterName: data.reporterName || user?.email || "Anonim",
      reporterEmail: data.reporterEmail,
      reason: data.reason as import("@/lib/types").ReportReason,
      details: data.details,
      status: "new" as const,
      createdAt: new Date().toISOString(),
    };
    await mutateDb((db) => {
      db.reports.unshift(report);
      for (const admin of db.users.filter((u) => u.role === "admin" && u.status === "active")) {
        db.notifications.unshift({
          id: `ntf-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          userId: admin.id,
          title: "Laporan lowongan baru",
          message: `${report.reason} — ${report.reporterName}`,
          type: "admin",
          link: "/admin/laporan",
          read: false,
          createdAt: report.createdAt,
        });
      }
    });
    return ok({ message: "Laporan Anda telah diterima dan akan ditinjau tim moderasi." }, 201);
  } catch (error) {
    return handleError(error);
  }
}
