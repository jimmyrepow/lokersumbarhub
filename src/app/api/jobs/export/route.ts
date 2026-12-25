import { handleError } from "@/lib/api";
import { requireUser } from "@/lib/auth";
import { toCsv } from "@/lib/csv";
import { getDb } from "@/lib/db";
import { JOB_EXPORT_HEADERS, jobToExportRow } from "@/lib/job-csv";
import { formatShortDate } from "@/lib/utils";

export async function GET() {
  try {
    const user = await requireUser(["employer", "admin"]);
    const db = getDb();
    let jobs = db.jobs;
    if (user.role === "employer") {
      const owned = new Set(db.companies.filter((c) => c.ownerId === user.id).map((c) => c.id));
      jobs = jobs.filter((j) => owned.has(j.companyId));
    }
    const csv = toCsv([...JOB_EXPORT_HEADERS], jobs.map(jobToExportRow));
    const stamp = formatShortDate(new Date()).replace(/\s+/g, "-");
    return new Response(csv, {
      status: 200,
      headers: {
        "Content-Type": "text/csv; charset=utf-8",
        "Content-Disposition": `attachment; filename="lowongan-${stamp}.csv"`,
      },
    });
  } catch (error) {
    return handleError(error);
  }
}
