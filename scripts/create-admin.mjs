import { randomBytes, scryptSync } from "node:crypto";
import { existsSync, readFileSync, renameSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { PrismaClient } from "@prisma/client";

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const ENV_FILE = path.join(ROOT, ".env");
const LOCAL_DB_FILE = path.join(ROOT, "data", "db.json");
const ADMIN_USER_ID = "usr-admin";

let USERNAME = "admin";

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

function readPasswordArg() {
  const args = process.argv.slice(2);
  const flagIdx = args.findIndex((a) => a === "--password" || a === "--set-password");
  const value = flagIdx === -1
    ? (args.find((a) => !a.startsWith("--")) || "").trim()
    : (args[flagIdx + 1] || "").trim();
  if (!value) return null;
  if (value.length < 8) {
    throw new Error("Kata sandi baru minimal 8 karakter. Contoh: npm run admin:password -- kata-sandi-kuat");
  }
  return value;
}

function derive(password, salt) {
  return scryptSync(password, salt, 64);
}

function hashLokerPassword(password) {
  const salt = randomBytes(16).toString("hex");
  return `${salt}:${derive(password, salt).toString("hex")}`;
}

function hashTugaskawanPassword(password) {
  const salt = randomBytes(16).toString("hex");
  return `scrypt$${salt}$${derive(password, salt).toString("hex")}`;
}

function reassignUserId(db, from, to) {
  for (const item of db.profiles || []) if (item.userId === from) item.userId = to;
  for (const item of db.companies || []) if (item.ownerId === from) item.ownerId = to;
  for (const item of db.resumes || []) if (item.userId === from) item.userId = to;
  for (const item of db.applications || []) if (item.userId === from) item.userId = to;
  for (const item of db.savedJobs || []) if (item.userId === from) item.userId = to;
  for (const item of db.notifications || []) if (item.userId === from) item.userId = to;
  for (const item of db.adminLogs || []) if (item.adminId === from) item.adminId = to;
}

function defaultWebManifest() {
  return {
    name: "SUMBARHUB — Platform Informasi dan Layanan Sumatera Barat",
    short_name: "SUMBARHUB",
    description: "Satu tempat untuk menemukan peluang karier (LokerSumbarHub) dan dukungan akademik serta layanan kreatif (TugasKawan) di Sumatera Barat.",
    start_url: "/",
    scope: "/",
    display: "standalone",
    orientation: "portrait",
    background_color: "#FFFFFF",
    theme_color: "#1255A0",
    lang: "id",
    dir: "ltr",
    categories: ["business", "jobs", "productivity"],
    icons: [
      { src: "/icons/icon-192.png", sizes: "192x192", type: "image/png", purpose: "any" },
      { src: "/icons/icon-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
      { src: "/icons/apple-touch-icon.png", sizes: "180x180", type: "image/png", purpose: "any" },
    ],
    shortcuts: [
      { name: "LokerSumbarHub", short_name: "Loker", url: "/loker", icons: [{ src: "/icons/icon-192.png", sizes: "192x192" }] },
      { name: "TugasKawan", short_name: "TugasKawan", url: "/tugaskawan", icons: [{ src: "/icons/icon-192.png", sizes: "192x192" }] },
      { name: "Cari Lowongan", short_name: "Lowongan", url: "/lowongan", icons: [{ src: "/icons/icon-192.png", sizes: "192x192" }] },
      { name: "Artikel Karier", short_name: "Artikel", url: "/artikel", icons: [{ src: "/icons/icon-192.png", sizes: "192x192" }] },
    ],
  };
}

function ensureWebManifest(db) {
  const current = db.webManifest;
  if (!current || typeof current !== "object" || Array.isArray(current)) {
    db.webManifest = defaultWebManifest();
    return true;
  }
  return false;
}

function ensureSingleAdminUser(db, newPassword) {
  let changed = false;
  const users = Array.isArray(db.users) ? db.users : [];
  let primary = users.find((u) => u.id === ADMIN_USER_ID)
    || users.find((u) => String(u.email || "").toLowerCase() === USERNAME)
    || users.find((u) => u.role === "admin");

  if (!primary) {
    const password = newPassword || (process.env.NODE_ENV === "production" ? randomBytes(24).toString("base64url") : "admin123");
    const created = new Date().toISOString();
    primary = {
      id: ADMIN_USER_ID,
      username: USERNAME,
      email: USERNAME,
      passwordHash: hashLokerPassword(password),
      role: "admin",
      status: "active",
      emailVerified: true,
      createdAt: created,
      updatedAt: created,
    };
    db.users = [primary, ...users];
    changed = true;
  } else {
    if (primary.id !== ADMIN_USER_ID) {
      const oldId = primary.id;
      primary.id = ADMIN_USER_ID;
      reassignUserId(db, oldId, ADMIN_USER_ID);
      changed = true;
    }
    if (primary.username !== USERNAME) { primary.username = USERNAME; changed = true; }
    if (primary.email !== USERNAME) { primary.email = USERNAME; changed = true; }
    if (primary.role !== "admin") { primary.role = "admin"; changed = true; }
    if (primary.status !== "active") { primary.status = "active"; changed = true; }
    if (!primary.emailVerified) { primary.emailVerified = true; changed = true; }
    if (primary.verificationToken || primary.resetToken || primary.resetTokenExpires) {
      primary.verificationToken = null;
      primary.resetToken = null;
      primary.resetTokenExpires = null;
      changed = true;
    }
    if (newPassword || !primary.passwordHash) {
      const password = newPassword || (process.env.NODE_ENV === "production" ? randomBytes(24).toString("base64url") : "admin123");
      primary.passwordHash = hashLokerPassword(password);
      primary.sessionVersion = (primary.sessionVersion ?? 0) + 1;
      changed = true;
    }
  }
  return { changed, admin: primary };
}

async function ensureLokerAccount(prisma, adminHash, newPassword, adminTelegramId, adminTelegramChatId) {
  const existing = await prisma.lokerAccount.findFirst({
    where: { OR: [{ roleCode: "admin" }, { telegramId: "0" }] },
    orderBy: { createdAt: "asc" },
  });
  const conflictingId = await prisma.lokerAccount.findUnique({
    where: { id: ADMIN_USER_ID },
    select: { id: true },
  });
  if (conflictingId && conflictingId.id !== existing?.id) {
    throw new Error("ID akun usr-admin sudah digunakan oleh akun LokerAccount lain.");
  }
  const configuredTelegramId = String(adminTelegramId || "").trim();
  const configuredTelegramChatId = String(adminTelegramChatId || "").trim();
  const telegramId = existing?.telegramId && existing.telegramId !== "0"
    ? existing.telegramId
    : (/^\d{5,20}$/.test(configuredTelegramId) ? configuredTelegramId : "0");
  const telegramChatId = existing?.telegramChatId
    || (/^\d{5,20}$/.test(configuredTelegramChatId)
      ? configuredTelegramChatId
      : (telegramId === "0" ? null : telegramId));
  const nextHash = newPassword ? hashLokerPassword(newPassword) : (adminHash || existing?.passwordHash || null);
  const data = {
    id: ADMIN_USER_ID,
    fullName: "Administrator SUMBARHUB",
    phone: "0",
    telegramId,
    telegramChatId,
    roleCode: "admin",
    status: "ACTIVE",
    telegramVerified: true,
    ...(nextHash ? { passwordHash: nextHash } : {}),
  };
  if (existing) {
    await prisma.lokerAccount.update({ where: { id: existing.id }, data });
    return { hash: data.passwordHash || existing.passwordHash };
  }
  await prisma.lokerAccount.create({ data: { ...data, passwordHash: data.passwordHash || hashLokerPassword(newPassword || (process.env.NODE_ENV === "production" ? randomBytes(24).toString("base64url") : "admin123")) } });
  return { hash: data.passwordHash };
}

async function main() {
  loadEnv();
  USERNAME = (process.env.ADMIN_USERNAME || "admin").trim() || "admin";
  const newPassword = readPasswordArg();
  const prisma = new PrismaClient();
  try {
    const admins = await prisma.admin.findMany({ orderBy: { createdAt: "asc" } });
    const primary = admins.find((a) => a.username === USERNAME) || admins[0];
    let tugaskawanHash = primary?.passwordHash;
    if (!primary) {
      const password = newPassword || (process.env.NODE_ENV === "production" ? randomBytes(24).toString("base64url") : "admin123");
      tugaskawanHash = hashTugaskawanPassword(password);
      await prisma.admin.create({ data: { username: USERNAME, passwordHash: tugaskawanHash } });
      console.log("TugasKawan: admin dibuat.");
    } else {
      if (newPassword || primary.username !== USERNAME || !primary.passwordHash) {
        tugaskawanHash = newPassword ? hashTugaskawanPassword(newPassword) : hashTugaskawanPassword(process.env.NODE_ENV === "production" ? randomBytes(24).toString("base64url") : "admin123");
        await prisma.admin.update({
          where: { id: primary.id },
          data: { username: USERNAME, passwordHash: tugaskawanHash },
        });
      }
      console.log("TugasKawan: admin siap dipakai.");
    }
    const extras = admins.filter((a) => a.id !== primary?.id).map((a) => a.id);
    if (extras.length > 0) await prisma.admin.deleteMany({ where: { id: { in: extras } } });

    let lokerHash = null;
    let lokerTelegramId = null;
    let lokerTelegramChatId = null;
    const row = await prisma.lokerStore.findUnique({ where: { id: "default" } });
    if (row && row.data && typeof row.data === "object" && Array.isArray(row.data.users)) {
      const data = structuredClone(row.data);
      const { changed, admin } = ensureSingleAdminUser(data, newPassword);
      lokerHash = admin.passwordHash;
      lokerTelegramId = admin.telegramId || null;
      lokerTelegramChatId = admin.telegramChatId || null;
      if (changed || ensureWebManifest(data)) {
        await prisma.lokerStore.update({
          where: { id: "default" },
          data: { data, version: row.version + 1 },
        });
        console.log("LokerSumbarHub (remote): akun/manifest disatukan di database.");
      } else {
        console.log("LokerSumbarHub (remote): sudah sesuai.");
      }
    } else {
      console.log("LokerSumbarHub (remote): lokerStore belum ada, akan dibuat saat aplikasi berjalan.");
    }

    if (existsSync(LOCAL_DB_FILE)) {
      const db = JSON.parse(readFileSync(LOCAL_DB_FILE, "utf8"));
      const { changed, admin } = ensureSingleAdminUser(db, newPassword);
      if (!lokerHash) lokerHash = admin.passwordHash;
      if (!lokerTelegramId) lokerTelegramId = admin.telegramId || null;
      if (!lokerTelegramChatId) lokerTelegramChatId = admin.telegramChatId || null;
      if (changed || ensureWebManifest(db)) {
        const tmp = `${LOCAL_DB_FILE}.${process.pid}.tmp`;
        writeFileSync(tmp, JSON.stringify(db, null, 2), "utf8");
        renameSync(tmp, LOCAL_DB_FILE);
        console.log("LokerSumbarHub (lokal): akun/manifest disatukan di database.");
      } else {
        console.log("LokerSumbarHub (lokal): sudah sesuai.");
      }
    }

    await ensureLokerAccount(prisma, lokerHash, newPassword, lokerTelegramId, lokerTelegramChatId);
    console.log("Tabel LokerRole / LokerAccount: admin dan role tersinkron di database.");
    console.log(newPassword
      ? `Selesai. Kata sandi admin ${USERNAME} diperbarui di tabel database.`
      : `Selesai. Kredensial admin ${USERNAME} dibaca/disimpan di tabel database (bukan .env).`);
  } finally {
    await prisma.$disconnect();
  }
}

main().catch((error) => {
  console.error("Gagal menyiapkan admin:", error.message);
  process.exit(1);
});
