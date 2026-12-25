import { existsSync, mkdirSync, readFileSync, unlinkSync, writeFileSync } from "fs";
import path from "path";
import { isRemoteDb } from "./db-mode";
import type { Resume } from "./types";

const RESUME_DIR = path.join(process.cwd(), "data", "resumes");

export function resumeFilePath(storagePath: string): string {
  const safeName = path.basename(storagePath);
  return path.join(RESUME_DIR, safeName);
}

/** Save a base64 PDF data URL and return its storage path. */
export function saveResumeFile(id: string, dataUrl: string): string {
  if (isRemoteDb()) return `db://resumes/${id}.pdf`;
  const base64 = dataUrl.includes(",") ? dataUrl.slice(dataUrl.indexOf(",") + 1) : dataUrl;
  mkdirSync(RESUME_DIR, { recursive: true });
  const storagePath = `resumes/${id}.pdf`;
  writeFileSync(resumeFilePath(storagePath), Buffer.from(base64, "base64"));
  return storagePath;
}

/** Read a stored resume as a data URL. Falls back to inline dataUrl. */
export function readResumeDataUrl(resume: Resume): string | null {
  if (resume.dataUrl) return resume.dataUrl;
  if (isRemoteDb()) return null;
  if (resume.storagePath) {
    const file = resumeFilePath(resume.storagePath);
    if (existsSync(file)) {
      const base64 = readFileSync(file).toString("base64");
      return `data:${resume.mimeType || "application/pdf"};base64,${base64}`;
    }
  }
  return null;
}

export function deleteResumeFile(resume: Pick<Resume, "storagePath">): void {
  if (!resume.storagePath || isRemoteDb() || resume.storagePath.startsWith("db://")) return;
  try {
    const file = resumeFilePath(resume.storagePath);
    if (existsSync(file)) unlinkSync(file);
  } catch {
    // Ignore missing or locked files; metadata is still removed.
  }
}
