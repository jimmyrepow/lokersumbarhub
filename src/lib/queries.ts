import { getDb, mutateDb } from "./db";
import { isExpired, slugify } from "./utils";
import type { Application, Article, Company, Job, Notification, User } from "./types";

export interface JobQuery {
  q?: string;
  location?: string;
  category?: string;
  employmentType?: string;
  education?: string;
  experience?: string;
  salary?: string;
  workArrangement?: string;
  datePosted?: string;
  sort?: string;
  page?: number;
  limit?: number;
  companyId?: string;
  includeAll?: boolean;
}

export function isJobPublicActive(job: Job): boolean {
  return job.status === "approved" && !isExpired(job.deadline);
}

export function getActiveJobs(): Job[] {
  return getDb().jobs.filter(isJobPublicActive);
}

export function getCompanyMap(): Map<string, Company> {
  return new Map(getDb().companies.map((c) => [c.id, c]));
}

export function getCategoryMap(): Map<string, { id: string; name: string; slug: string; icon: string; description: string }> {
  return new Map(getDb().categories.map((c) => [c.id, c]));
}

export function getLocationMap(): Map<string, { id: string; name: string; slug: string; type: "Kota" | "Kabupaten" }> {
  return new Map(getDb().locations.map((l) => [l.name, l]));
}

export function queryJobs(params: JobQuery): { jobs: Job[]; total: number; page: number; totalPages: number } {
  const db = getDb();
  const companies = getCompanyMap();
  let list = db.jobs.filter((job) => (params.includeAll ? true : isJobPublicActive(job)));

  if (params.companyId) {
    list = list.filter((j) => j.companyId === params.companyId);
  }

  if (params.q?.trim()) {
    const q = params.q.trim().toLowerCase();
    list = list.filter((job) => {
      const company = companies.get(job.companyId);
      return (
        job.title.toLowerCase().includes(q) ||
        job.description.toLowerCase().includes(q) ||
        job.skills.some((s) => s.toLowerCase().includes(q)) ||
        (company?.name.toLowerCase().includes(q) ?? false)
      );
    });
  }

  if (params.location && params.location !== "all") {
    const locName = db.locations.find((l) => l.slug === params.location || l.name === params.location)?.name ?? params.location;
    list = list.filter((j) => j.location === locName);
  }

  if (params.category && params.category !== "all") {
    const cat = db.categories.find((c) => c.slug === params.category || c.id === params.category);
    if (cat) list = list.filter((j) => j.categoryId === cat.id);
  }

  if (params.employmentType && params.employmentType !== "all") {
    list = list.filter((j) => j.employmentType === params.employmentType);
  }

  if (params.education && params.education !== "all" && params.education !== "Semua jenjang") {
    list = list.filter((j) => j.education === params.education || j.education === "Semua jenjang");
  }

  if (params.experience !== undefined && params.experience !== "" && params.experience !== "all") {
    const min = Number(params.experience);
    if (!Number.isNaN(min)) list = list.filter((j) => j.experienceMin <= min);
  }

  if (params.salary && params.salary !== "all") {
    const [minStr, maxStr] = params.salary.split("-");
    const min = minStr ? Number(minStr) : 0;
    const max = maxStr ? Number(maxStr) : Infinity;
    list = list.filter((j) => {
      const upper = j.salaryMax ?? j.salaryMin ?? 0;
      const lower = j.salaryMin ?? 0;
      if (lower === 0 && upper === 0) return false;
      return upper >= min && lower <= max;
    });
  }

  if (params.workArrangement && params.workArrangement !== "all") {
    list = list.filter((j) => j.workArrangement === params.workArrangement);
  }

  if (params.datePosted && params.datePosted !== "all") {
    const days = Number(params.datePosted);
    const cutoff = Date.now() - days * 86400000;
    list = list.filter((j) => new Date(j.publishedAt).getTime() >= cutoff);
  }

  switch (params.sort) {
    case "salary":
      list.sort((a, b) => (b.salaryMax ?? b.salaryMin ?? 0) - (a.salaryMax ?? a.salaryMin ?? 0));
      break;
    case "deadline":
      list.sort((a, b) => new Date(a.deadline).getTime() - new Date(b.deadline).getTime());
      break;
    case "relevance":
      list.sort((a, b) => Number(b.featured) - Number(a.featured) || new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime());
      break;
    default:
      list.sort((a, b) => new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime());
  }

  const rawLimit = Number(params.limit);
  const limit = Number.isFinite(rawLimit) && rawLimit >= 1 ? Math.min(50, Math.floor(rawLimit)) : 12;
  const total = list.length;
  const totalPages = Math.max(1, Math.ceil(total / limit));
  const rawPage = Number(params.page);
  const requestedPage = Number.isFinite(rawPage) && rawPage >= 1 ? Math.floor(rawPage) : 1;
  const page = Math.min(requestedPage, totalPages);
  const jobs = list.slice((page - 1) * limit, page * limit);

  return { jobs, total, page, totalPages };
}

export function getPlatformStats() {
  const db = getDb();
  const activeJobs = getActiveJobs();
  const weekAgo = Date.now() - 7 * 86400000;
  const newThisWeek = activeJobs.filter((j) => new Date(j.publishedAt).getTime() >= weekAgo).length;
  const companiesWithActiveJobs = new Set(activeJobs.map((j) => j.companyId)).size;
  const jobSeekers = db.users.filter((u) => u.role === "job_seeker" && u.status === "active").length;
  const demoRecords = activeJobs.filter((j) => j.isDemo).length;
  return {
    activeJobs: activeJobs.length,
    companies: Math.max(companiesWithActiveJobs, db.companies.filter((c) => c.status === "active").length),
    jobSeekers,
    newThisWeek,
    isDemoDataset: demoRecords > 0,
    demoRecords,
  };
}

export function getActiveCountByCategory(): Record<string, number> {
  const counts: Record<string, number> = {};
  for (const job of getActiveJobs()) {
    counts[job.categoryId] = (counts[job.categoryId] ?? 0) + 1;
  }
  return counts;
}

export function getActiveCountByLocation(): Record<string, number> {
  const counts: Record<string, number> = {};
  for (const job of getActiveJobs()) {
    counts[job.location] = (counts[job.location] ?? 0) + 1;
  }
  return counts;
}

export function getJobBySlug(slug: string): Job | null {
  return getDb().jobs.find((j) => j.slug === slug) ?? null;
}

export function getJobById(id: string): Job | null {
  return getDb().jobs.find((j) => j.id === id) ?? null;
}

export function getRelatedJobs(job: Job, limit = 4): Job[] {
  return getActiveJobs()
    .filter((j) => j.id !== job.id)
    .map((j) => ({
      job: j,
      score:
        (j.categoryId === job.categoryId ? 3 : 0) +
        (j.location === job.location ? 2 : 0) +
        j.skills.filter((s) => job.skills.includes(s)).length,
    }))
    .sort((a, b) => b.score - a.score || new Date(b.job.publishedAt).getTime() - new Date(a.job.publishedAt).getTime())
    .slice(0, limit)
    .map((x) => x.job);
}

export function getCompanyBySlug(slug: string): Company | null {
  return getDb().companies.find((c) => c.slug === slug) ?? null;
}

export function getCompanyById(id: string): Company | null {
  return getDb().companies.find((c) => c.id === id) ?? null;
}

export function getPublicCompanies(): Array<Company & { activeVacancies: number }> {
  const db = getDb();
  const active = getActiveJobs();
  return db.companies
    .filter((c) => c.status === "active" && c.industry !== "Belum diisi" && c.address !== "Belum diisi")
    .map((c) => ({ ...c, activeVacancies: active.filter((j) => j.companyId === c.id).length }))
    .sort((a, b) => Number(b.verified) - Number(a.verified) || b.activeVacancies - a.activeVacancies || a.name.localeCompare(b.name));
}

export function isArticlePublic(article: Article): boolean {
  if (article.status === "published") return true;
  if (article.status === "scheduled" && article.scheduledAt) {
    return new Date(article.scheduledAt).getTime() <= Date.now();
  }
  return false;
}

export function getPublishedArticles(): Article[] {
  return getDb()
    .articles.filter(isArticlePublic)
    .sort((a, b) => {
      const aTime = new Date(a.publishedAt || a.scheduledAt || a.createdAt).getTime();
      const bTime = new Date(b.publishedAt || b.scheduledAt || b.createdAt).getTime();
      return bTime - aTime;
    });
}

export function getArticleBySlug(slug: string): Article | null {
  return getDb().articles.find((a) => a.slug === slug && isArticlePublic(a)) ?? null;
}

export function makeUniqueSlug(base: string, exists: (slug: string) => boolean): string {
  const prefix = slugify(base) || "item";
  let candidate = prefix;
  let i = 2;
  while (exists(candidate)) {
    candidate = `${prefix}-${i}`;
    i += 1;
  }
  return candidate;
}

export async function createNotification(input: Omit<Notification, "id" | "read" | "createdAt">): Promise<void> {
  await mutateDb((db) => {
    db.notifications.unshift({
      ...input,
      id: `ntf-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      read: false,
      createdAt: new Date().toISOString(),
    });
  });
}

export async function logAdminAction(admin: User, action: string, targetType: string, targetId: string, detail: string): Promise<void> {
  await mutateDb((db) => {
    db.adminLogs.unshift({
      id: `log-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      adminId: admin.id,
      adminEmail: admin.email,
      action,
      targetType,
      targetId,
      detail,
      createdAt: new Date().toISOString(),
    });
  });
}

export function getApplicationById(id: string): Application | null {
  return getDb().applications.find((a) => a.id === id) ?? null;
}
