import { CATEGORIES, EXPERIENCE_OPTIONS, LOCATIONS, SALARY_RANGES } from "./constants";

export type JobFilters = {
  q: string;
  location: string;
  category: string;
  employmentType: string;
  education: string;
  experience: string;
  salary: string;
  workArrangement: string;
  datePosted: string;
  sort: string;
  page: number;
};

export const defaultJobFilters: JobFilters = {
  q: "",
  location: "",
  category: "",
  employmentType: "",
  education: "",
  experience: "",
  salary: "",
  workArrangement: "",
  datePosted: "",
  sort: "terbaru",
  page: 1,
};

/** Convert filters to URLSearchParams, omitting defaults so URLs stay clean. */
export function filtersToParams(filters: JobFilters): URLSearchParams {
  const params = new URLSearchParams();
  Object.entries(filters).forEach(([key, value]) => {
    if (!value) return;
    if (key === "sort" && value === "terbaru") return;
    if (key === "page" && value === 1) return;
    params.set(key, String(value));
  });
  return params;
}

export type ActiveFilterChip = { label: string; key: keyof JobFilters };

export function getActiveFilterChips(filters: JobFilters): ActiveFilterChip[] {
  const chips: ActiveFilterChip[] = [];
  if (filters.q) chips.push({ label: `Kata kunci: ${filters.q}`, key: "q" });
  if (filters.location) chips.push({ label: LOCATIONS.find((l) => l.slug === filters.location)?.name ?? filters.location, key: "location" });
  if (filters.category) chips.push({ label: CATEGORIES.find((c) => c.slug === filters.category)?.name ?? filters.category, key: "category" });
  if (filters.employmentType) chips.push({ label: filters.employmentType, key: "employmentType" });
  if (filters.education) chips.push({ label: filters.education, key: "education" });
  if (filters.experience) chips.push({ label: EXPERIENCE_OPTIONS.find((e) => e.value === filters.experience)?.label ?? filters.experience, key: "experience" });
  if (filters.salary) chips.push({ label: SALARY_RANGES.find((s) => s.value === filters.salary)?.label ?? filters.salary, key: "salary" });
  if (filters.workArrangement) chips.push({ label: filters.workArrangement, key: "workArrangement" });
  if (filters.datePosted) chips.push({ label: `${filters.datePosted} hari terakhir`, key: "datePosted" });
  return chips;
}
