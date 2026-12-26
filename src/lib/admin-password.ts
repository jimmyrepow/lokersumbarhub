import { randomBytes, scryptSync } from "node:crypto";
import { hashPassword } from "./auth-crypto";
import { prisma } from "./prisma";

const TK_KEY_LENGTH = 64;

export function hashTugaskawanPassword(password: string): string {
  const salt = randomBytes(16).toString("hex");
  const derived = scryptSync(password, salt, TK_KEY_LENGTH).toString("hex");
  return `scrypt$${salt}$${derived}`;
}

export function getAdminUsername(): string {
  return process.env.ADMIN_USERNAME?.trim() || "admin";
}

export async function findPrimaryAdminAccount() {
  return prisma.lokerAccount.findFirst({
    where: { roleCode: "admin" },
    orderBy: { createdAt: "asc" },
    select: { id: true, passwordHash: true, status: true, sessionVersion: true },
  });
}

export async function syncAdminPassword(password: string, lokerHash = hashPassword(password)): Promise<void> {
  const tugaskawanHash = hashTugaskawanPassword(password);
  const now = new Date();
  await Promise.all([
    prisma.lokerAccount.updateMany({
      where: { roleCode: "admin" },
      data: { passwordHash: lokerHash, sessionVersion: { increment: 1 }, updatedAt: now },
    }),
    prisma.admin.updateMany({
      where: { username: getAdminUsername() },
      data: { passwordHash: tugaskawanHash, updatedAt: now },
    }),
  ]);
}
