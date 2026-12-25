import { randomBytes, scryptSync } from "node:crypto";
import { readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { PrismaClient } from "@prisma/client";

const ENV_FILE = path.join(path.dirname(fileURLToPath(import.meta.url)), "..", ".env");

function loadEnv() {
  try {
    process.loadEnvFile(ENV_FILE);
  } catch {
    try {
      const content = readFileSync(ENV_FILE, "utf8");
      for (const line of content.split(/\r?\n/)) {
        const match = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$/);
        if (match && !process.env[match[1]]) {
          process.env[match[1]] = match[2].replace(/^["']|["']$/g, "");
        }
      }
    } catch {}
  }
}

function hashPassword(password) {
  const salt = randomBytes(16).toString("hex");
  const derived = scryptSync(password, salt, 64).toString("hex");
  return `scrypt$${salt}$${derived}`;
}

async function main() {
  loadEnv();
  const username = (process.argv[2] || process.env.ADMIN_USERNAME || "").trim();
  const password = process.argv[3] || process.env.ADMIN_PASSWORD || "";

  if (!username || !password) {
    console.error("Usage: npm run admin:create -- <username> <password>");
    process.exit(1);
  }
  if (username.length < 3 || password.length < 8) {
    console.error("Username minimal 3 karakter, password minimal 8 karakter.");
    process.exit(1);
  }

  const prisma = new PrismaClient();
  try {
    const admin = await prisma.admin.upsert({
      where: { username },
      update: { passwordHash: hashPassword(password) },
      create: { username, passwordHash: hashPassword(password) },
    });
    console.log(`Admin "${admin.username}" siap dipakai (id: ${admin.id}).`);
  } finally {
    await prisma.$disconnect();
  }
}

main().catch((error) => {
  console.error("Gagal membuat admin:", error.message);
  process.exit(1);
});
