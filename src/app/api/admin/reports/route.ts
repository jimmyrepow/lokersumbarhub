import { fail, handleError, ok, readJson } from "@/lib/api";
import { requireUser } from "@/lib/auth";
import { getDb, mutateDb } from "@/lib/db";
import { logAdminAction } from "@/lib/queries";
import { z } from "zod";

const schema = z.object({
  reportId: z.string().min(1),
  status: z.enum(["new", "reviewing", "resolved", "dismissed"]),
  adminNote: z.string().max(1000).optional().default(""),
});

export async function PATCH(request: Request) {
  try {
    const admin = await requireUser(["admin"]);
    const data = schema.parse(await readJson(request));
    const db = getDb();
    if (!db.reports.some((r) => r.id === data.reportId)) return fail("Laporan tidak ditemukan.", 404);
    await mutateDb((draft) => {
      const report = draft.reports.find((r) => r.id === data.reportId);
      if (!report) return;
      report.status = data.status;
      report.adminNote = data.adminNote;
    });
    await logAdminAction(admin, "update_report", "report", data.reportId, `${data.status} — ${data.adminNote}`);
    return ok({ message: "Status laporan diperbarui." });
  } catch (error) {
    return handleError(error);
  }
}
