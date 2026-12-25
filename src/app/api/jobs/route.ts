import { fail, handleError, ok, rateLimit, readJson } from "@/lib/api";
import { requireUser } from "@/lib/auth";
import { getDb, mutateDb } from "@/lib/db";
import { makeUniqueSlug, queryJobs } from "@/lib/queries";
import { jobPostSchema } from "@/lib/validations";
import type { Job } from "@/lib/types";
import { isFutureDeadline, normalizeDeadline, parsePositiveInt } from "@/lib/utils";
import { NextRequest } from "next/server";

export async function GET(request: NextRequest) {
  try {
    const p = request.nextUrl.searchParams;
    const result = queryJobs({
      q: p.get("q") ?? undefined,
      location: p.get("location") ?? undefined,
      category: p.get("category") ?? undefined,
      employmentType: p.get("employmentType") ?? undefined,
      education: p.get("education") ?? undefined,
      experience: p.get("experience") ?? undefined,
      salary: p.get("salary") ?? undefined,
      workArrangement: p.get("workArrangement") ?? undefined,
      datePosted: p.get("datePosted") ?? undefined,
      sort: p.get("sort") ?? undefined,
      page: parsePositiveInt(p.get("page"), 1),
      limit: parsePositiveInt(p.get("limit"), 12),
      companyId: p.get("companyId") ?? undefined,
    });
    return ok(result);
  } catch (error) {
    return handleError(error);
  }
}

export async function POST(request: Request) {
  try {
    const user = await requireUser(["employer", "admin"]);
    if (!rateLimit(`jobpost:${user.id}`, 20, 60000)) return fail("Terlalu banyak pengajuan lowongan.", 429);
    const data = jobPostSchema.parse(await readJson(request));
    if (!isFutureDeadline(data.deadline)) {
      return fail("Batas pendaftaran harus setelah tanggal hari ini.", 422, { deadline: "Pilih tanggal di masa depan" });
    }
    if (data.applicationMethod === "external" && !data.externalUrl) {
      return fail("URL pendaftaran eksternal wajib diisi.", 422, { externalUrl: "Masukkan tautan pendaftaran" });
    }
    if (data.salaryMin && data.salaryMax && data.salaryMax < data.salaryMin) {
      return fail("Gaji maksimum tidak boleh lebih kecil dari gaji minimum.", 422, { salaryMax: "Periksa rentang gaji" });
    }
    const db = getDb();
    const company = user.role === "admin"
      ? db.companies.find((c) => c.id === data.companyId) ?? db.companies.find((c) => c.ownerId === user.id)
      : db.companies.find((c) => c.ownerId === user.id);
    if (!company) return fail("Profil perusahaan tidak ditemukan.", 400);
    if (company.status !== "active") return fail("Perusahaan Anda sedang ditangguhkan.", 403);
    if (company.industry === "Belum diisi" || company.address === "Belum diisi") {
      return fail("Lengkapi profil perusahaan terlebih dahulu sebelum memasang lowongan.", 400);
    }

    const now = new Date().toISOString();
    const id = `job-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
    const slug = makeUniqueSlug(`${data.title}-${data.location}`, (s) => db.jobs.some((j) => j.slug === s));
    const job: Job = {
      id,
      slug,
      title: data.title,
      companyId: company.id,
      categoryId: data.categoryId,
      location: data.location,
      addressDetail: data.addressDetail,
      employmentType: data.employmentType as Job["employmentType"],
      workArrangement: data.workArrangement as Job["workArrangement"],
      salaryMin: data.salaryMin ?? null,
      salaryMax: data.salaryMax ?? null,
      education: data.education as Job["education"],
      experienceMin: data.experienceMin,
      experienceLabel: data.experienceMin === 0 ? "Fresh Graduate" : `${data.experienceMin} tahun pengalaman`,
      description: data.description,
      responsibilities: data.responsibilities,
      requirements: data.requirements,
      skills: data.skills,
      benefits: data.benefits,
      workingSchedule: data.workingSchedule,
      applicationMethod: data.applicationMethod,
      externalUrl: data.externalUrl || undefined,
      deadline: normalizeDeadline(data.deadline),
      status: data.submit ? "pending" : "draft",
      featured: false,
      isDemo: false,
      views: 0,
      publishedAt: data.submit ? now : "",
      createdAt: now,
      updatedAt: now,
    };

    await mutateDb((draft) => {
      draft.jobs.unshift(job);
    });
    return ok({ job, message: data.submit ? "Lowongan dikirim untuk moderasi admin." : "Draf lowongan berhasil disimpan." }, 201);
  } catch (error) {
    return handleError(error);
  }
}
