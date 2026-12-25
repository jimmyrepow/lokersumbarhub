import { fail, handleError, ok, rateLimit, readJson } from "@/lib/api";
import { requireUser } from "@/lib/auth";
import { toCsv } from "@/lib/csv";
import { getDb, mutateDb } from "@/lib/db";
import { JOB_IMPORT_HEADERS, JOB_IMPORT_TEMPLATE_ROWS, parseJobImportCsv } from "@/lib/job-csv";
import { makeUniqueSlug } from "@/lib/queries";
import type { Job } from "@/lib/types";
import { slugify } from "@/lib/utils";
import { z } from "zod";

const MAX_ROWS = 200;

export async function GET() {
  try {
    await requireUser(["employer", "admin"]);
    const csv = toCsv([...JOB_IMPORT_HEADERS], JOB_IMPORT_TEMPLATE_ROWS);
    return new Response(csv, {
      status: 200,
      headers: {
        "Content-Type": "text/csv; charset=utf-8",
        "Content-Disposition": 'attachment; filename="template-impor-lowongan.csv"',
      },
    });
  } catch (error) {
    return handleError(error);
  }
}

const importSchema = z.object({
  csv: z.string().min(1, "Berkas atau teks CSV kosong").max(2_000_000),
});

export async function POST(request: Request) {
  try {
    const user = await requireUser(["employer", "admin"]);
    if (!rateLimit(`jobimport:${user.id}`, 10, 60000)) return fail("Terlalu banyak impor dalam waktu singkat.", 429);
    const { csv } = importSchema.parse(await readJson(request));

    const db = getDb();
    const company = user.role === "admin"
      ? db.companies.find((c) => c.address !== "Belum diisi" && c.status === "active")
      : db.companies.find((c) => c.ownerId === user.id);
    if (!company) return fail("Profil perusahaan tidak ditemukan.", 400);
    if (company.status !== "active") return fail("Perusahaan Anda sedang ditangguhkan.", 403);
    if (company.industry === "Belum diisi" || company.address === "Belum diisi") {
      return fail("Lengkapi profil perusahaan terlebih dahulu sebelum mengimpor lowongan.", 400);
    }

    const parsed = parseJobImportCsv(csv);
    if (parsed.total === 0) return fail("Tidak ada baris data yang terbaca. Pastikan baris pertama adalah judul kolom.", 422);
    if (parsed.total > MAX_ROWS) return fail(`Maksimal ${MAX_ROWS} lowongan per impor. Pecah berkas menjadi beberapa bagian.`, 422);

    const valid = parsed.records.filter((r) => r.data);
    const failed = parsed.records
      .filter((r) => !r.data)
      .map((r) => ({ row: r.row, errors: r.errors }));

    if (valid.length === 0) {
      const fieldErrors: Record<string, string> = {};
      for (const f of failed.slice(0, 10)) fieldErrors[`baris_${f.row}`] = f.errors.join(" · ");
      return fail("Semua baris memiliki kesalahan. Periksa detail per baris di bawah.", 422, fieldErrors);
    }

    const created: Job[] = [];
    await mutateDb((draft) => {
      const now = new Date().toISOString();
      for (const item of valid) {
        const data = item.data!;
        const id = `job-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
        const slug = makeUniqueSlug(`${data.title}-${data.location}`, (s) => draft.jobs.some((j) => j.slug === s));
        const job: Job = {
          id,
          slug: slug || slugify(`${data.title}-${id}`),
          title: data.title,
          companyId: company.id,
          categoryId: data.categoryId,
          location: data.location,
          addressDetail: "",
          employmentType: data.employmentType,
          workArrangement: data.workArrangement,
          salaryMin: data.salaryMin,
          salaryMax: data.salaryMax,
          education: data.education,
          experienceMin: data.experienceMin,
          experienceLabel: data.experienceMin === 0 ? "Fresh Graduate" : `${data.experienceMin} tahun pengalaman`,
          description: data.description,
          responsibilities: data.responsibilities,
          requirements: data.requirements,
          skills: data.skills,
          benefits: data.benefits,
          workingSchedule: data.workingSchedule,
          applicationMethod: data.applicationMethod,
          externalUrl: data.externalUrl,
          deadline: data.deadline,
          status: "pending",
          featured: false,
          isDemo: false,
          views: 0,
          publishedAt: now,
          createdAt: now,
          updatedAt: now,
        };
        draft.jobs.unshift(job);
        created.push(job);
      }
    });

    return ok(
      {
        created: created.length,
        failed,
        message: `${created.length} lowongan berhasil diimpor dan dikirim untuk moderasi admin.${failed.length ? ` ${failed.length} baris dilewati.` : ""}`,
      },
      201,
    );
  } catch (error) {
    return handleError(error);
  }
}
