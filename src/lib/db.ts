import { mkdirSync, readFileSync, renameSync, writeFileSync, existsSync } from "fs";
import path from "path";
import { createSeedDatabase } from "./seed";
import { saveResumeFile } from "./resume-storage";
import type { Database } from "./types";

const DATA_DIR = path.join(process.cwd(), "data");
const DB_FILE = path.join(DATA_DIR, "db.json");

let cache: Database | null = null;
let writeQueue: Promise<unknown> = Promise.resolve();

function load(): Database {
  if (cache) return cache;
  if (existsSync(DB_FILE)) {
    let parsed: unknown;
    try {
      parsed = JSON.parse(readFileSync(DB_FILE, "utf8"));
    } catch (error) {
      console.error("[DB] Gagal membaca data aplikasi; berkas dipertahankan agar dapat dipulihkan.", error);
      throw new Error("Data aplikasi tidak dapat dibaca. Pulihkan data/db.json dari cadangan sebelum melanjutkan.");
    }

    if (
      !parsed ||
      typeof parsed !== "object" ||
      !Array.isArray((parsed as Database).users) ||
      !Array.isArray((parsed as Database).jobs)
    ) {
      throw new Error("Struktur data aplikasi tidak valid. Pulihkan data/db.json dari cadangan sebelum melanjutkan.");
    }

    const database = parsed as Database;
    if (!Array.isArray(database.resumes)) database.resumes = [];
    migrateInlineResumes(database);
    cache = database;
    return cache;
  }

  const seeded = createSeedDatabase();
  cache = seeded;
  persistSync(seeded);
  return seeded;
}

/** Move legacy inline base64 resumes out of db.json so the database stays light. */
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

export function getDb(): Database {
  return load();
}

export function mutateDb<T>(fn: (db: Database) => T): Promise<T> {
  const run = async (): Promise<T> => {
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
  const seeded = createSeedDatabase();
  cache = seeded;
  persistSync(seeded);
  return seeded;
}
