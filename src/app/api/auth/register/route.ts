import { NextResponse } from "next/server";
import { fail, getClientIp, handleError, rateLimit, readJson } from "@/lib/api";
import { generateToken, hashPassword } from "@/lib/auth-crypto";
import { getPublicUser, setSessionCookie, touchLastLogin } from "@/lib/auth";
import { getDb, mutateDb } from "@/lib/db";
import { makeUniqueSlug } from "@/lib/queries";
import { registerEmployerSchema, registerSeekerSchema } from "@/lib/validations";
import type { Company, JobSeekerProfile, User } from "@/lib/types";
import { slugify } from "@/lib/utils";

export async function POST(request: Request) {
  try {
    if (!rateLimit(`register:${getClientIp(request)}`, 10, 60000)) {
      return fail("Terlalu banyak percobaan pendaftaran. Coba lagi beberapa saat.", 429);
    }
    const body = (await readJson(request)) as Record<string, unknown>;
    const accountType = body.accountType === "employer" ? "employer" : "job_seeker";
    const now = new Date().toISOString();
    const id = `usr-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;

    if (accountType === "job_seeker") {
      const data = registerSeekerSchema.parse(body);
      const db = getDb();
      if (db.users.some((u) => u.email === data.email)) {
        return fail("Email sudah terdaftar. Silakan masuk atau gunakan email lain.", 409);
      }
      const user: User = {
        id,
        email: data.email,
        passwordHash: hashPassword(data.password),
        role: "job_seeker",
        status: "active",
        emailVerified: false,
        verificationToken: generateToken(20),
        createdAt: now,
        updatedAt: now,
      };
      const profile: JobSeekerProfile = {
        userId: id,
        fullName: data.fullName,
        phone: data.phone,
        address: "",
        city: "",
        headline: "",
        summary: "",
        education: [],
        experience: [],
        skills: [],
        certifications: [],
        preferredCategories: [],
        preferredLocations: [],
        updatedAt: now,
      };
      await mutateDb((draft) => {
        draft.users.push(user);
        draft.profiles.push(profile);
        draft.notifications.unshift({
          id: `ntf-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          userId: id,
          title: "Verifikasi email Anda",
          message: "Segera verifikasi alamat email untuk mengamankan akun Anda.",
          type: "system",
          link: `/verifikasi-email?token=${user.verificationToken}`,
          read: false,
          createdAt: now,
        });
      });
      await setSessionCookie(user);
      touchLastLogin(user.id);
      return NextResponse.json({
        ok: true,
        data: { user: getPublicUser(user), verificationUrl: `/verifikasi-email?token=${user.verificationToken}` },
      }, { status: 201 });
    }

    const data = registerEmployerSchema.parse(body);
    const db = getDb();
    if (db.users.some((u) => u.email === data.email)) {
      return fail("Email sudah terdaftar. Silakan masuk atau gunakan email lain.", 409);
    }
    const user: User = {
      id,
      email: data.email,
      passwordHash: hashPassword(data.password),
      role: "employer",
      status: "active",
      emailVerified: false,
      verificationToken: generateToken(20),
      createdAt: now,
      updatedAt: now,
    };
    const companyId = `cmp-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
    const company: Company = {
      id: companyId,
      ownerId: id,
      name: data.companyName,
      slug: makeUniqueSlug(slugify(data.companyName), (s) => db.companies.some((c) => c.slug === s)),
      industry: "Belum diisi",
      location: "Kota Padang",
      address: "Belum diisi",
      phone: data.phone,
      picName: data.picName,
      description: "Lengkapi profil perusahaan Anda untuk dapat mengajukan verifikasi dan memasang lowongan.",
      verified: false,
      verificationStatus: "unverified",
      status: "active",
      isDemo: false,
      createdAt: now,
      updatedAt: now,
    };
    await mutateDb((draft) => {
      draft.users.push(user);
      draft.companies.push(company);
      draft.notifications.unshift({
        id: `ntf-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        userId: id,
        title: "Perusahaan terdaftar",
        message: "Lengkapi profil perusahaan dan ajukan verifikasi sebelum lowongan dipublikasikan.",
        type: "company",
        link: "/employer/profil",
        read: false,
        createdAt: now,
      });
    });
    await setSessionCookie(user);
    touchLastLogin(user.id);
    return NextResponse.json({ ok: true, data: { user: getPublicUser(user), company } }, { status: 201 });
  } catch (error) {
    return handleError(error);
  }
}
