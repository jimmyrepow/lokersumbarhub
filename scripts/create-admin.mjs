import { randomBytes, scryptSync, timingSafeEqual } from "node:crypto";
import { existsSync, readFileSync, renameSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { PrismaClient } from "@prisma/client";

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const ENV_FILE = path.join(ROOT, ".env");
const LOCAL_DB_FILE = path.join(ROOT, "data", "db.json");
let USERNAME = "admin";
let PASSWORD = "admin123";
const ADMIN_USER_ID = "usr-admin";

function resolveCredentials() {
  USERNAME = (process.env.ADMIN_USERNAME || "admin").trim() || "admin";
  const envPassword = (process.env.ADMIN_PASSWORD || "").trim();
  if (envPassword.length >= 8) {
    PASSWORD = envPassword;
    return;
  }
  if (process.env.NODE_ENV === "production") {
    throw new Error("ADMIN_PASSWORD wajib diisi minimal 8 karakter di produksi.");
  }
  console.warn("Peringatan: ADMIN_PASSWORD belum diatur, memakai fallback admin123 untuk pengembangan.");
  PASSWORD = "admin123";
}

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

function derive(password, salt) {
  return scryptSync(password, salt, 64);
}

function hashLokerPassword(password) {
  const salt = randomBytes(16).toString("hex");
  return `${salt}:${derive(password, salt).toString("hex")}`;
}

function verifyLokerPassword(password, stored) {
  const parts = String(stored || "").split(":");
  if (parts.length !== 2) return false;
  const expected = Buffer.from(parts[1], "hex");
  const actual = derive(password, parts[0]);
  return expected.length === actual.length && timingSafeEqual(actual, expected);
}

function hashTugaskawanPassword(password) {
  const salt = randomBytes(16).toString("hex");
  return `scrypt$${salt}$${derive(password, salt).toString("hex")}`;
}

function verifyTugaskawanPassword(password, stored) {
  const parts = String(stored || "").split("$");
  if (parts.length !== 3 || parts[0] !== "scrypt") return false;
  const expected = Buffer.from(parts[2], "hex");
  const actual = derive(password, parts[1]);
  return expected.length === actual.length && timingSafeEqual(actual, expected);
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
      { src: "/icons/icon-512.png", sizes: "512x512", type: "image/png", purpose: "any" },
      { src: "/icons/icon-maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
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

function ensureSingleAdminUser(db) {
  let changed = false;
  const users = Array.isArray(db.users) ? db.users : [];
  let primary = users.find((u) => u.id === ADMIN_USER_ID)
    || users.find((u) => String(u.email || "").toLowerCase() === USERNAME)
    || users.find((u) => u.role === "admin");

  if (!primary) {
    const created = new Date().toISOString();
    primary = {
      id: ADMIN_USER_ID,
      username: USERNAME,
      email: USERNAME,
      passwordHash: hashLokerPassword(PASSWORD),
      role: "admin",
      status: "active",
      emailVerified: true,
      createdAt: created,
      updatedAt: created,
    };
    db.users = [primary];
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
    if (!verifyLokerPassword(PASSWORD, primary.passwordHash)) {
      primary.passwordHash = hashLokerPassword(PASSWORD);
      changed = true;
    }
  }

  const extras = db.users.filter((u) => u.id !== primary.id);
  if (extras.length > 0) {
    for (const user of extras) reassignUserId(db, user.id, primary.id);
    db.users = [primary];
    changed = true;
  }

  for (const log of db.adminLogs || []) {
    if (log.adminEmail !== USERNAME) { log.adminEmail = USERNAME; changed = true; }
  }
  for (const notification of db.notifications || []) {
    if (notification.id === "ntf-demo-1" && notification.title !== "Selamat datang, Admin") {
      notification.title = "Selamat datang, Admin";
      notification.message = "Akun admin aktif. Kelola lowongan, verifikasi perusahaan, dan konten di panel admin.";
      changed = true;
    }
  }
  return changed;
}

async function main() {
  loadEnv();
  resolveCredentials();
  const prisma = new PrismaClient();
  try {
    const admins = await prisma.admin.findMany({ orderBy: { createdAt: "asc" } });
    const primary = admins.find((a) => a.username === USERNAME) || admins[0];
    if (!primary) {
      await prisma.admin.create({ data: { username: USERNAME, passwordHash: hashTugaskawanPassword(PASSWORD) } });
      console.log("TugasKawan: admin dibuat.");
    } else {
      const valid = verifyTugaskawanPassword(PASSWORD, primary.passwordHash);
      if (primary.username !== USERNAME || !valid) {
        await prisma.admin.update({
          where: { id: primary.id },
          data: { username: USERNAME, passwordHash: valid ? primary.passwordHash : hashTugaskawanPassword(PASSWORD) },
        });
      }
      console.log("TugasKawan: admin siap dipakai.");
    }
    const extras = admins.filter((a) => a.id !== primary?.id).map((a) => a.id);
    if (extras.length > 0) {
      await prisma.admin.deleteMany({ where: { id: { in: extras } } });
      console.log(`TugasKawan: ${extras.length} admin lain dihapus.`);
    }

    const row = await prisma.lokerStore.findUnique({ where: { id: "default" } });
    if (row && row.data && typeof row.data === "object" && Array.isArray(row.data.users)) {
      const data = structuredClone(row.data);
      const changed = ensureSingleAdminUser(data) || ensureWebManifest(data);
      if (changed) {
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
      if (ensureSingleAdminUser(db) || ensureWebManifest(db)) {
        const tmp = `${LOCAL_DB_FILE}.${process.pid}.tmp`;
        writeFileSync(tmp, JSON.stringify(db, null, 2), "utf8");
        renameSync(tmp, LOCAL_DB_FILE);
        console.log("LokerSumbarHub (lokal): akun/manifest disatukan di database.");
      } else {
        console.log("LokerSumbarHub (lokal): sudah sesuai.");
      }
    }

    console.log(`Selesai. Kredensial admin tunggal: ${USERNAME} (kata sandi dari ADMIN_PASSWORD di .env).`);
  } finally {
    await prisma.$disconnect();
  }
}

main().catch((error) => {
  console.error("Gagal menyiapkan admin:", error.message);
  process.exit(1);
});
