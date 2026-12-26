import { z } from "zod";
import { EDUCATION_LEVELS, EMPLOYMENT_TYPES, WORK_ARRANGEMENTS } from "./constants";

export const registerTelegramSchema = z.object({
  fullName: z.string().trim().min(3, "Nama lengkap minimal 3 karakter").max(100, "Nama lengkap maksimal 100 karakter"),
  phone: z.string().trim().min(9, "Nomor HP / Telepon tidak valid").max(30, "Nomor HP / Telepon terlalu panjang"),
  telegramId: z.string().trim().min(3, "ID Telegram wajib diisi").max(64, "ID Telegram terlalu panjang"),
  roleCode: z.string().trim().min(2, "Role wajib dipilih").max(40),
  agree: z.literal(true, { errorMap: () => ({ message: "Anda harus menyetujui Syarat dan Ketentuan" }) }),
});

export const otpVerifySchema = z.object({
  otpId: z.string().trim().min(8, "Sesi OTP tidak valid"),
  code: z.string().trim().regex(/^\d{6}$/, "Kode OTP harus 6 angka"),
});

export const telegramLoginRequestSchema = z.object({
  telegramId: z.string().trim().min(3, "ID Telegram wajib diisi").max(64, "ID Telegram terlalu panjang"),
});

export const registerSeekerSchema = z
  .object({
    fullName: z.string().trim().min(3, "Nama lengkap minimal 3 karakter").max(100),
    email: z.string().trim().email("Format email tidak valid").toLowerCase(),
    phone: z.string().trim().min(9, "Nomor telepon tidak valid").max(20),
    password: z.string().min(8, "Kata sandi minimal 8 karakter").max(72),
    confirmPassword: z.string(),
    agree: z.literal(true, { errorMap: () => ({ message: "Anda harus menyetujui Syarat dan Ketentuan" }) }),
  })
  .refine((d) => d.password === d.confirmPassword, {
    message: "Konfirmasi kata sandi tidak cocok",
    path: ["confirmPassword"],
  });

export const registerEmployerSchema = z
  .object({
    companyName: z.string().trim().min(3, "Nama perusahaan minimal 3 karakter").max(120),
    email: z.string().trim().email("Format email tidak valid").toLowerCase(),
    phone: z.string().trim().min(9, "Nomor telepon tidak valid").max(20),
    picName: z.string().trim().min(3, "Nama penanggung jawab minimal 3 karakter").max(100),
    password: z.string().min(8, "Kata sandi minimal 8 karakter").max(72),
    confirmPassword: z.string(),
    agree: z.literal(true, { errorMap: () => ({ message: "Anda harus menyetujui Syarat dan Ketentuan" }) }),
  })
  .refine((d) => d.password === d.confirmPassword, {
    message: "Konfirmasi kata sandi tidak cocok",
    path: ["confirmPassword"],
  });

export const loginSchema = z.object({
  username: z
    .string()
    .trim()
    .min(3, "Username minimal 3 karakter")
    .max(60, "Username maksimal 60 karakter")
    .toLowerCase()
    .refine((v) => /^[a-z0-9._-]+$/.test(v), "Format username tidak valid"),
  password: z.string().min(1, "Kata sandi wajib diisi").max(200),
});

export const jobPostSchema = z.object({
  title: z.string().trim().min(5, "Judul lowongan minimal 5 karakter").max(120),
  companyId: z.string().optional(),
  categoryId: z.string().min(1, "Kategori wajib dipilih"),
  location: z.string().min(1, "Lokasi wajib dipilih"),
  addressDetail: z.string().trim().max(240).optional().default(""),
  employmentType: z.enum(EMPLOYMENT_TYPES as [string, ...string[]]),
  workArrangement: z.enum(WORK_ARRANGEMENTS.map((w) => w.value) as [string, ...string[]]),
  salaryMin: z.number().int().nonnegative().nullable().optional(),
  salaryMax: z.number().int().nonnegative().nullable().optional(),
  education: z.enum(EDUCATION_LEVELS as [string, ...string[]]),
  experienceMin: z.number().int().min(0).max(40).default(0),
  description: z.string().trim().min(30, "Deskripsi pekerjaan minimal 30 karakter"),
  responsibilities: z.array(z.string().trim().min(1)).min(1, "Tambahkan minimal satu tanggung jawab"),
  requirements: z.array(z.string().trim().min(1)).min(1, "Tambahkan minimal satu persyaratan"),
  skills: z.array(z.string().trim().min(1)).default([]),
  benefits: z.array(z.string().trim().min(1)).default([]),
  workingSchedule: z.string().trim().max(160).optional().default("Senin–Jumat, 08.00–17.00 WIB"),
  deadline: z.string().min(1, "Batas pendaftaran wajib diisi").refine((v) => !Number.isNaN(new Date(v).getTime()), { message: "Format tanggal tidak valid" }),
  applicationMethod: z.enum(["platform", "external"]).default("platform"),
  externalUrl: z.string().trim().url("URL pendaftaran tidak valid").optional().or(z.literal("")),
  submit: z.boolean().default(false),
});

export const applicationSchema = z.object({
  jobId: z.string().min(1),
  coverLetter: z.string().trim().max(2000).optional().default(""),
  resumeId: z.string().optional().nullable(),
});

export const profileSchema = z.object({
  fullName: z.string().trim().min(3).max(100),
  phone: z.string().trim().max(20).optional().default(""),
  address: z.string().trim().max(300).optional().default(""),
  city: z.string().trim().max(100).optional().default(""),
  headline: z.string().trim().max(160).optional().default(""),
  summary: z.string().trim().max(2000).optional().default(""),
  skills: z.array(z.string().trim().min(1)).default([]),
  certifications: z.array(z.string().trim().min(1)).default([]),
  preferredCategories: z.array(z.string()).default([]),
  preferredLocations: z.array(z.string()).default([]),
  education: z
    .array(
      z.object({
        institution: z.string().trim(),
        degree: z.string().trim(),
        major: z.string().trim(),
        startYear: z.string().trim(),
        endYear: z.string().trim(),
      })
    )
    .default([]),
  experience: z
    .array(
      z.object({
        company: z.string().trim(),
        position: z.string().trim(),
        start: z.string().trim(),
        end: z.string().trim(),
        description: z.string().trim(),
      })
    )
    .default([]),
  portfolioUrl: z.string().trim().max(300).optional().default(""),
  linkedinUrl: z.string().trim().max(300).optional().default(""),
});

export const reportSchema = z.object({
  jobId: z.string().optional().nullable(),
  companyId: z.string().optional().nullable(),
  jobUrl: z.string().trim().max(300).optional().nullable(),
  reporterName: z.string().trim().min(2, "Nama wajib diisi").max(100),
  reporterEmail: z.string().trim().email("Email tidak valid"),
  reason: z.string().min(3, "Pilih alasan laporan"),
  details: z.string().trim().min(10, "Jelaskan laporan minimal 10 karakter").max(2000),
});

export const companyProfileSchema = z.object({
  name: z.string().trim().min(3, "Nama perusahaan minimal 3 karakter").max(120),
  industry: z.string().trim().min(2, "Bidang industri wajib diisi").max(100),
  location: z.string().trim().min(2, "Lokasi wajib diisi").max(100),
  address: z.string().trim().min(5, "Alamat minimal 5 karakter").max(300),
  website: z
    .string()
    .trim()
    .max(300)
    .optional()
    .default("")
    .refine((v) => v === "" || /^https?:\/\/.+/i.test(v), { message: "Situs web harus diawali http:// atau https://" }),
  phone: z.string().trim().min(9).max(30),
  picName: z.string().trim().min(3).max(100),
  description: z.string().trim().min(20).max(3000),
});
