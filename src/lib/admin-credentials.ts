import { randomBytes } from "node:crypto";
import { hashPassword, verifyPassword } from "./auth-crypto";
import type { Database, User } from "./types";

function resolveAdminPassword(): string {
  const value = process.env.ADMIN_PASSWORD?.trim();
  if (value && value.length >= 8) return value;
  if (process.env.NODE_ENV === "production") {
    // Never create or seed a production admin with the old weak default.
    return randomBytes(24).toString("base64url");
  }
  return "admin123";
}

export const ADMIN_USERNAME = process.env.ADMIN_USERNAME?.trim() || "admin";
export const ADMIN_PASSWORD = resolveAdminPassword();
export const ADMIN_USER_ID = "usr-admin";

export function ensureSingleAdminUser(db: Database): boolean {
  let changed = false;

  let primary = db.users.find((u) => u.id === ADMIN_USER_ID)
    || db.users.find((u) => u.email.toLowerCase() === ADMIN_USERNAME)
    || db.users.find((u) => u.role === "admin");

  if (!primary) {
    const created = new Date().toISOString();
    primary = {
      id: ADMIN_USER_ID,
      username: ADMIN_USERNAME,
      email: ADMIN_USERNAME,
      passwordHash: hashPassword(ADMIN_PASSWORD),
      role: "admin",
      status: "active",
      emailVerified: true,
      createdAt: created,
      updatedAt: created,
    } as User;
    db.users = [primary];
    changed = true;
  } else {
    if (primary.id !== ADMIN_USER_ID) {
      const oldId = primary.id;
      primary.id = ADMIN_USER_ID;
      reassignUserId(db, oldId, ADMIN_USER_ID);
      changed = true;
    }
    if (primary.username !== ADMIN_USERNAME) {
      primary.username = ADMIN_USERNAME;
      changed = true;
    }
    if (primary.email !== ADMIN_USERNAME) {
      primary.email = ADMIN_USERNAME;
      changed = true;
    }
    if (primary.role !== "admin") {
      primary.role = "admin";
      changed = true;
    }
    if (primary.status !== "active") {
      primary.status = "active";
      changed = true;
    }
    if (!primary.emailVerified) {
      primary.emailVerified = true;
      changed = true;
    }
    if (primary.verificationToken || primary.resetToken || primary.resetTokenExpires) {
      primary.verificationToken = null;
      primary.resetToken = null;
      primary.resetTokenExpires = null;
      changed = true;
    }
    if (!primary.passwordHash || !verifyPassword(ADMIN_PASSWORD, primary.passwordHash)) {
      primary.passwordHash = hashPassword(ADMIN_PASSWORD);
      primary.sessionVersion = (primary.sessionVersion ?? 0) + 1;
      changed = true;
    }
  }

  const extras = db.users.filter((u) => u.id !== primary!.id);
  if (extras.length > 0) {
    const removed = new Set(extras.map((u) => u.id));
    for (const id of removed) reassignUserId(db, id, primary!.id);
    db.users = [primary!];
    changed = true;
  }

  for (const log of db.adminLogs) {
    if (log.adminEmail !== ADMIN_USERNAME) {
      log.adminEmail = ADMIN_USERNAME;
      changed = true;
    }
  }

  for (const notification of db.notifications) {
    if (notification.id === "ntf-demo-1" && notification.title !== "Selamat datang, Admin") {
      notification.title = "Selamat datang, Admin";
      notification.message = "Akun admin aktif. Kelola lowongan, verifikasi perusahaan, dan konten di panel admin.";
      changed = true;
    }
  }

  return changed;
}

function reassignUserId(db: Database, from: string, to: string) {
  for (const profile of db.profiles) if (profile.userId === from) profile.userId = to;
  for (const company of db.companies) if (company.ownerId === from) company.ownerId = to;
  for (const resume of db.resumes) if (resume.userId === from) resume.userId = to;
  for (const application of db.applications) if (application.userId === from) application.userId = to;
  for (const saved of db.savedJobs) if (saved.userId === from) saved.userId = to;
  for (const notification of db.notifications) if (notification.userId === from) notification.userId = to;
  for (const log of db.adminLogs) if (log.adminId === from) log.adminId = to;
}
