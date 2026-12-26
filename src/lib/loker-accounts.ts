import { AuthError } from "./auth";
import { getDb, mutateDb, preloadDb } from "./db";
import { prisma } from "./prisma";
import { normalizePhone } from "./loker-telegram";
import { slugify } from "./utils";
import type { Role, User } from "./types";

export type PublicRole = {
  code: string;
  name: string;
  description: string | null;
  appRole: Role;
  homePath: string;
};

export type RegistrationPayload = {
  fullName: string;
  phone: string;
  telegramId: string;
  telegramChatId: string;
  telegramUsername: string | null;
  roleCode: string;
};

async function withDbRetry<T>(fn: () => Promise<T>): Promise<T> {
  let lastError: unknown;
  for (let attempt = 0; attempt < 4; attempt++) {
    try {
      return await fn();
    } catch (error) {
      lastError = error;
      const code = (error as { code?: string })?.code;
      const message = error instanceof Error ? error.message.toLowerCase() : "";
      const transient =
        code === "P2024" ||
        code === "P1001" ||
        code === "P1002" ||
        message.includes("timed out fetching a new connection") ||
        message.includes("connection pool");
      if (!transient || attempt === 3) throw error;
      await new Promise((resolve) => setTimeout(resolve, 250 * (attempt + 1)));
    }
  }
  throw lastError;
}

export async function listPublicRoles(): Promise<PublicRole[]> {
  const roles = await withDbRetry(() => prisma.lokerRole.findMany({
    where: { active: true, isPublic: true },
    orderBy: { sortOrder: "asc" },
    select: { code: true, name: true, description: true, appRole: true, homePath: true },
  }));
  return roles.map((r) => ({
    code: r.code,
    name: r.name,
    description: r.description,
    appRole: r.appRole as Role,
    homePath: r.homePath,
  }));
}

export async function getRoleLabel(roleCode?: string): Promise<string | undefined> {
  if (!roleCode) return undefined;
  const role = await withDbRetry(() => prisma.lokerRole.findUnique({ where: { code: roleCode }, select: { name: true } }));
  return role?.name;
}

export async function getPublicRole(roleCode: string): Promise<PublicRole> {
  const role = await withDbRetry(() => prisma.lokerRole.findFirst({
    where: { code: roleCode, active: true, isPublic: true },
    select: { code: true, name: true, description: true, appRole: true, homePath: true },
  }));
  if (!role) throw new AuthError("Role pendaftaran tidak valid.", 422);
  return {
    code: role.code,
    name: role.name,
    description: role.description,
    appRole: role.appRole as Role,
    homePath: role.homePath,
  };
}

export async function findAccountByTelegram(telegramChatId: string) {
  return prisma.lokerAccount.findUnique({ where: { telegramId: telegramChatId } });
}

export async function assertRegistrationAvailable(telegramChatId: string, phone: string) {
  const existing = await prisma.lokerAccount.findFirst({
    where: { OR: [{ telegramId: telegramChatId }, { phone }] },
    select: { telegramId: true, phone: true },
  });
  if (existing) {
    throw new AuthError(
      existing.telegramId === telegramChatId
        ? "ID Telegram ini sudah terdaftar. Silakan masuk dengan OTP Telegram."
        : "Nomor HP / Telepon ini sudah terdaftar. Silakan masuk dengan OTP Telegram.",
      409,
    );
  }
}

export async function registerAccountFromPayload(payload: RegistrationPayload): Promise<User> {
  const role = await getPublicRole(payload.roleCode);
  const phone = normalizePhone(payload.phone);
  const fullName = String(payload.fullName || "").trim();
  if (fullName.length < 3) throw new AuthError("Nama lengkap minimal 3 karakter.", 422);

  await assertRegistrationAvailable(payload.telegramChatId, phone);

  let account;
  try {
    account = await prisma.lokerAccount.create({
      data: {
        fullName,
        phone,
        telegramId: payload.telegramChatId,
        telegramChatId: payload.telegramChatId,
        telegramUsername: payload.telegramUsername,
        roleCode: role.code,
        status: "ACTIVE",
        telegramVerified: true,
      },
    });
  } catch (error) {
    if (typeof error === "object" && error !== null && "code" in error && error.code === "P2002") {
      await assertRegistrationAvailable(payload.telegramChatId, phone);
      throw new AuthError("Data Telegram atau nomor HP sudah terdaftar. Silakan masuk dengan OTP Telegram.", 409);
    }
    throw error;
  }

  const now = new Date().toISOString();
  const user: User = {
    id: account.id,
    email: "",
    passwordHash: "",
    role: role.appRole,
    roleCode: role.code,
    fullName,
    phone,
    telegramId: account.telegramId,
    telegramChatId: account.telegramChatId || undefined,
    telegramUsername: account.telegramUsername || undefined,
    telegramVerified: true,
    status: "active",
    emailVerified: false,
    createdAt: now,
    updatedAt: now,
    sessionVersion: 0,
  };

  try {
    await mutateDb((db) => {
      if (db.users.some((u) => u.id === user.id)) return;
      db.users.push(user);
      if (role.appRole === "employer") {
        if (!db.companies.some((c) => c.ownerId === user.id)) {
          const base = slugify(fullName) || `perusahaan-${account.id.slice(-6)}`;
          let slug = base;
          let suffix = 1;
          while (db.companies.some((c) => c.slug === slug)) slug = `${base}-${suffix++}`;
          db.companies.push({
            id: `cmp-${account.id}`,
            ownerId: user.id,
            name: fullName,
            slug,
            industry: "Belum diisi",
            location: "Sumatera Barat",
            address: "",
            phone,
            picName: fullName,
            description: "Deskripsi perusahaan belum diisi. Lengkapi profil perusahaan Anda di dashboard.",
            verified: false,
            verificationStatus: "unverified",
            status: "active",
            isDemo: false,
            createdAt: now,
            updatedAt: now,
          });
        }
      } else if (!db.profiles.some((p) => p.userId === user.id)) {
        db.profiles.push({
          userId: user.id,
          fullName,
          phone,
          address: "",
          city: "",
          education: [],
          experience: [],
          skills: [],
          certifications: [],
          preferredCategories: [],
          preferredLocations: [],
          updatedAt: now,
        });
      }
    });
  } catch (error) {
    await prisma.lokerAccount.delete({ where: { id: account.id } }).catch(() => undefined);
    throw error;
  }

  return user;
}

export async function touchAccountLogin(telegramChatId: string, userId?: string) {
  await prisma.lokerAccount.updateMany({
    where: { telegramId: telegramChatId },
    data: { lastLoginAt: new Date() },
  });
  if (!userId) return;
  await mutateDb((db) => {
    const user = db.users.find((u) => u.id === userId);
    if (user) {
      user.lastLoginAt = new Date().toISOString();
      user.updatedAt = user.lastLoginAt;
    }
  });
}

export async function resolveLoginUserByTelegram(telegramChatId: string): Promise<User | null> {
  await preloadDb();
  const account = await prisma.lokerAccount.findUnique({
    where: { telegramId: telegramChatId },
    include: { role: true },
  });
  if (!account) return null;
  if (account.status !== "ACTIVE") {
    throw new AuthError("Akun Anda sedang ditangguhkan. Hubungi administrator.", 403);
  }

  let user = getDb().users.find((u) => u.id === account.id);
  if (!user) {
    const now = new Date().toISOString();
    user = {
      id: account.id,
      email: "",
      passwordHash: "",
      role: (account.role.appRole || "job_seeker") as Role,
      roleCode: account.roleCode,
      fullName: account.fullName,
      phone: account.phone,
      telegramId: account.telegramId,
      telegramChatId: account.telegramChatId || undefined,
      telegramUsername: account.telegramUsername || undefined,
      telegramVerified: account.telegramVerified,
      status: "active",
      emailVerified: false,
      createdAt: now,
      updatedAt: now,
      sessionVersion: account.sessionVersion,
    };
    await mutateDb((db) => {
      if (!db.users.some((u) => u.id === user!.id)) db.users.push(user!);
    });
  }
  return user;
}
