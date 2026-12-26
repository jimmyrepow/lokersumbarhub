import { existsSync, mkdirSync, readFileSync, renameSync, writeFileSync } from "fs";
import path from "path";
import type { Prisma } from "@prisma/client";
import { isRemoteDb } from "./db-mode";
import { prisma } from "./prisma";
import { createSeedDatabase } from "./seed";
import { refreshBotProfileIntoCache } from "./bot-profile";
import { ensureSingleAdminUser } from "./admin-credentials";
import { defaultWebManifest, sanitizeWebManifest } from "./manifest";
import { saveResumeFile } from "./resume-storage";
import type { Database } from "./types";

const DATA_DIR = path.join(process.cwd(), "data");
const DB_FILE = path.join(DATA_DIR, "db.json");

let cache: Database | null = null;
let remoteVersion = 0;
let preloadPromise: Promise<Database> | null = null;
let writeQueue: Promise<unknown> = Promise.resolve();

export { isRemoteDb };

function isValidDatabase(parsed: unknown): parsed is Database {
  return (
    !!parsed &&
    typeof parsed === "object" &&
    Array.isArray((parsed as Database).users) &&
    Array.isArray((parsed as Database).jobs)
  );
}

function prepare(db: Database): Database {
  if (!Array.isArray(db.resumes)) db.resumes = [];
  const adminChanged = ensureSingleAdminUser(db);
  let manifestChanged = false;
  if (!sanitizeWebManifest(db.webManifest)) {
    db.webManifest = defaultWebManifest();
    manifestChanged = true;
  }
  if (!isRemoteDb()) {
    migrateInlineResumes(db);
    if (adminChanged || manifestChanged) persistSync(db);
  }
  return db;
}

function migrateInlineResumes(db: Database) {
  let changed = false;
  for (const resume of db.resumes) {
    if (resume.dataUrl) {
      try {
        resume.storagePath = saveResumeFile(resume.id, resume.dataUrl);
        delete resume.dataUrl;
        changed = true;
      } catch {
        // Keep inline data if the file cannot be written.
      }
    }
  }
  if (changed) persistSync(db);
}

function persistSync(db: Database) {
  mkdirSync(DATA_DIR, { recursive: true });
  const tmp = `${DB_FILE}.${process.pid}.tmp`;
  writeFileSync(tmp, JSON.stringify(db, null, 2), "utf8");
  renameSync(tmp, DB_FILE);
}

async function loadRemote(): Promise<Database> {
  const row = await prisma.lokerStore.findUnique({ where: { id: "default" } });
  if (row && isValidDatabase(row.data)) {
    const data = structuredClone(row.data) as Database;
    const adminChanged = ensureSingleAdminUser(data);
    let manifestChanged = false;
    if (!sanitizeWebManifest(data.webManifest)) {
      data.webManifest = defaultWebManifest();
      manifestChanged = true;
    }
    if (adminChanged || manifestChanged) {
      const version = row.version + 1;
      await prisma.lokerStore.update({
        where: { id: "default" },
        data: { data: data as unknown as Prisma.InputJsonValue, version },
      });
      remoteVersion = version;
    } else {
      remoteVersion = row.version;
    }
    cache = prepare(data);
    await refreshBotProfileIntoCache(cache, true);
    return cache;
  }

  const seeded = prepare(createSeedDatabase());
  await refreshBotProfileIntoCache(seeded, true);
  const version = (row?.version ?? 0) + 1;
  await prisma.lokerStore.upsert({
    where: { id: "default" },
    create: { id: "default", data: seeded as unknown as Prisma.InputJsonValue, version },
    update: { data: seeded as unknown as Prisma.InputJsonValue, version },
  });
  remoteVersion = version;
  cache = seeded;
  return seeded;
}

export function preloadDb(): Promise<Database> {
  if (!isRemoteDb()) return Promise.resolve(getDb());
  const checkAndReload = async (): Promise<Database> => {
    try {
      const row = await prisma.lokerStore.findUnique({
        where: { id: "default" },
        select: { version: true },
      });
      if (cache && row && row.version === remoteVersion) {
        await refreshBotProfileIntoCache(cache);
        return cache;
      }
    } catch (error) {
      console.error("[DB] Gagal memeriksa versi data remote:", error);
    }
    return loadRemote();
  };
  if (!preloadPromise) {
    preloadPromise = checkAndReload()
      .catch((error) => {
        throw error;
      })
      .finally(() => {
        preloadPromise = null;
      });
  }
  return preloadPromise;
}

export async function getFreshDb(): Promise<Database> {
  return preloadDb();
}

function load(): Database {
  if (cache) return cache;
  if (isRemoteDb()) {
    void preloadDb().catch((error) => console.error("[DB] Gagal memuat data dari database:", error));
    cache = prepare(createSeedDatabase());
    return cache;
  }
  if (existsSync(DB_FILE)) {
    let parsed: unknown;
    try {
      parsed = JSON.parse(readFileSync(DB_FILE, "utf8"));
    } catch (error) {
      console.error("[DB] Gagal membaca data aplikasi; berkas dipertahankan agar dapat dipulihkan.", error);
      throw new Error("Data aplikasi tidak dapat dibaca. Pulihkan data/db.json dari cadangan sebelum melanjutkan.");
    }

    if (!isValidDatabase(parsed)) {
      throw new Error("Struktur data aplikasi tidak valid. Pulihkan data/db.json dari cadangan sebelum melanjutkan.");
    }

    cache = prepare(parsed as Database);
    return cache;
  }

  const seeded = prepare(createSeedDatabase());
  cache = seeded;
  persistSync(seeded);
  return seeded;
}

export function getDb(): Database {
  return load();
}

async function persistRemote(db: Database, expectedVersion: number): Promise<number> {
  const res = await prisma.lokerStore.updateMany({
    where: { id: "default", version: expectedVersion },
    data: { data: db as unknown as Prisma.InputJsonValue, version: { increment: 1 } },
  });
  if (res.count !== 1) throw new Error("Konflik pembaruan data. Coba lagi.");
  return expectedVersion + 1;
}

export function mutateDb<T>(fn: (db: Database) => T): Promise<T> {
  const run = async (): Promise<T> => {
    if (isRemoteDb()) {
      for (let attempt = 0; attempt < 5; attempt++) {
        await preloadDb();
        const draft = prepare(structuredClone(cache!) as Database);
        const result = fn(draft);
        try {
          const nextVersion = await persistRemote(draft, remoteVersion);
          cache = draft;
          remoteVersion = nextVersion;
          return result;
        } catch (error) {
          if (attempt === 4 || !(error instanceof Error) || !error.message.includes("Konflik pembaruan data")) {
            throw error;
          }
          preloadPromise = null;
          await loadRemote();
        }
      }
      throw new Error("Gagal menyimpan data setelah beberapa percobaan.");
    }

    const db = load();
    const result = fn(db);
    persistSync(db);
    return result;
  };
  const next = writeQueue.then(run, run);
  writeQueue = next.catch(() => undefined);
  return next;
}

export function resetDb(): Database {
  const seeded = prepare(createSeedDatabase());
  cache = seeded;
  if (!isRemoteDb()) persistSync(seeded);
  return seeded;
}

export async function resetDbAsync(): Promise<Database> {
  if (!isRemoteDb()) return resetDb();
  const seeded = prepare(createSeedDatabase());
  const version = remoteVersion + 1;
  await prisma.lokerStore.upsert({
    where: { id: "default" },
    create: { id: "default", data: seeded as unknown as Prisma.InputJsonValue, version },
    update: { data: seeded as unknown as Prisma.InputJsonValue, version },
  });
  remoteVersion = version;
  cache = seeded;
  return seeded;
}
