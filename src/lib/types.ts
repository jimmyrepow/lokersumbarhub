export type Role = "job_seeker" | "employer" | "admin";

export type UserStatus = "active" | "suspended" | "pending";

export type JobStatus = "draft" | "pending" | "approved" | "rejected" | "revision" | "expired" | "suspended";

export type ApplicationStatus =
  | "terkirim"
  | "ditinjau"
  | "dalam_seleksi"
  | "wawancara"
  | "diterima"
  | "ditolak";

export type WorkArrangement = "on-site" | "remote" | "hybrid";

export type EmploymentType = "Full Time" | "Part Time" | "Freelance" | "Contract" | "Internship";

export type EducationLevel =
  | "SMP"
  | "SMA/SMK"
  | "D1"
  | "D2"
  | "D3"
  | "D4"
  | "S1"
  | "S2"
  | "S3"
  | "Semua jenjang";

export type ReportReason =
  | "Lowongan mencurigakan / penipuan"
  | "Informasi tidak sesuai"
  | "Lowongan kedaluwarsa"
  | "Perusahaan tidak dapat diverifikasi"
  | "Lainnya";

export interface User {
  id: string;
  username?: string;
  email: string;
  passwordHash: string;
  role: Role;
  roleCode?: string;
  fullName?: string;
  phone?: string;
  telegramId?: string;
  telegramChatId?: string;
  telegramUsername?: string;
  telegramVerified?: boolean;
  status: UserStatus;
  emailVerified: boolean;
  verificationToken?: string | null;
  resetToken?: string | null;
  resetTokenExpires?: string | null;
  createdAt: string;
  updatedAt: string;
  lastLoginAt?: string | null;
  sessionVersion?: number;
}

export interface JobSeekerProfile {
  userId: string;
  fullName: string;
  phone: string;
  address: string;
  city: string;
  birthDate?: string;
  gender?: string;
  headline?: string;
  summary?: string;
  education: Array<{
    institution: string;
    degree: string;
    major: string;
    startYear: string;
    endYear: string;
  }>;
  experience: Array<{
    company: string;
    position: string;
    start: string;
    end: string;
    description: string;
  }>;
  skills: string[];
  certifications: string[];
  portfolioUrl?: string;
  linkedinUrl?: string;
  preferredCategories: string[];
  preferredLocations: string[];
  photoUrl?: string | null;
  updatedAt: string;
}

export interface Company {
  id: string;
  ownerId: string;
  name: string;
  slug: string;
  industry: string;
  location: string;
  address: string;
  website?: string;
  phone: string;
  picName: string;
  description: string;
  logoUrl?: string | null;
  verified: boolean;
  verificationStatus: "unverified" | "pending" | "verified" | "rejected";
  verificationNote?: string;
  status: "active" | "suspended";
  isDemo: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface CompanyVerification {
  id: string;
  companyId: string;
  businessLicense: string;
  npwp?: string;
  documentNote?: string;
  status: "pending" | "approved" | "rejected" | "revision";
  reviewNote?: string;
  reviewedBy?: string;
  createdAt: string;
  reviewedAt?: string;
}

export interface JobCategory {
  id: string;
  name: string;
  slug: string;
  icon: string;
  description: string;
}

export interface Location {
  id: string;
  name: string;
  slug: string;
  type: "Kota" | "Kabupaten";
}

export interface Job {
  id: string;
  slug: string;
  title: string;
  companyId: string;
  categoryId: string;
  location: string;
  addressDetail?: string;
  employmentType: EmploymentType;
  workArrangement: WorkArrangement;
  salaryMin: number | null;
  salaryMax: number | null;
  education: EducationLevel;
  experienceMin: number;
  experienceLabel?: string;
  description: string;
  responsibilities: string[];
  requirements: string[];
  skills: string[];
  benefits: string[];
  workingSchedule: string;
  applicationMethod: "platform" | "external";
  externalUrl?: string;
  deadline: string;
  status: JobStatus;
  featured: boolean;
  isDemo: boolean;
  moderationNote?: string;
  views: number;
  publishedAt: string;
  createdAt: string;
  updatedAt: string;
}

export interface Resume {
  id: string;
  userId: string;
  fileName: string;
  mimeType: string;
  size: number;
  /** Relative path under data/ for the stored PDF. Keeps db.json small. */
  storagePath?: string;
  /** Legacy inline data URL; migrated to storagePath on load. */
  dataUrl?: string;
  createdAt: string;
}

export interface Application {
  id: string;
  jobId: string;
  userId: string;
  companyId: string;
  coverLetter: string;
  resumeId?: string | null;
  resumeName?: string;
  status: ApplicationStatus;
  employerNote?: string;
  createdAt: string;
  updatedAt: string;
}

export interface SavedJob {
  id: string;
  userId: string;
  jobId: string;
  createdAt: string;
}

export interface Notification {
  id: string;
  userId: string;
  title: string;
  message: string;
  type: "job" | "application" | "company" | "admin" | "system";
  link?: string;
  read: boolean;
  createdAt: string;
}

export interface ArticleCategory {
  id: string;
  name: string;
  slug: string;
}

export interface Article {
  id: string;
  slug: string;
  title: string;
  excerpt: string;
  content: string;
  categoryId: string;
  coverColor: string;
  author: string;
  status: "draft" | "published" | "scheduled";
  publishedAt: string;
  scheduledAt?: string;
  readMinutes: number;
  createdAt: string;
  updatedAt: string;
}

export interface JobReport {
  id: string;
  jobId?: string | null;
  companyId?: string | null;
  reporterName: string;
  reporterEmail: string;
  reason: ReportReason;
  details: string;
  status: "new" | "reviewing" | "resolved" | "dismissed";
  adminNote?: string;
  createdAt: string;
}

export interface AdminLog {
  id: string;
  adminId: string;
  adminEmail: string;
  action: string;
  targetType: string;
  targetId: string;
  detail: string;
  createdAt: string;
}

export interface WebsiteSettings {
  siteName: string;
  tagline: string;
  contactEmail: string;
  contactPhone: string;
  address: string;
  heroHeadline: string;
  heroSubtext: string;
  employerCtaTitle: string;
  maintenanceMode: boolean;
  demoBanner: boolean;
  updatedAt: string;
}

export interface Database {
  users: User[];
  profiles: JobSeekerProfile[];
  companies: Company[];
  verifications: CompanyVerification[];
  categories: JobCategory[];
  locations: Location[];
  jobs: Job[];
  resumes: Resume[];
  applications: Application[];
  savedJobs: SavedJob[];
  notifications: Notification[];
  articleCategories: ArticleCategory[];
  articles: Article[];
  reports: JobReport[];
  adminLogs: AdminLog[];
  settings: WebsiteSettings;
  webManifest: Record<string, unknown>;
  searchHistory: Record<string, string[]>;
}
