import { fail, handleError, ok, readJson } from "@/lib/api";
import { requireUser } from "@/lib/auth";
import { getDb, isRemoteDb, mutateDb } from "@/lib/db";
import { deleteResumeFile, saveResumeFile } from "@/lib/resume-storage";
import type { Resume } from "@/lib/types";
import { z } from "zod";

const uploadSchema = z.object({
  fileName: z.string().min(3).max(180),
  mimeType: z.string(),
  size: z.number().int().positive().max(5242880),
  dataUrl: z.string().startsWith("data:application/pdf;base64,"),
});

export async function GET() {
  try {
    const user = await requireUser(["job_seeker", "employer", "admin"]);
    return ok(
      getDb()
        .resumes.filter((r) => r.userId === user.id)
        .map(({ id, userId, fileName, mimeType, size, createdAt }) => ({ id, userId, fileName, mimeType, size, createdAt })),
    );
  } catch (error) {
    return handleError(error);
  }
}

export async function POST(request: Request) {
  try {
    const user = await requireUser(["job_seeker"]);
    const data = uploadSchema.parse(await readJson(request));
    if (data.mimeType !== "application/pdf" && !data.fileName.toLowerCase().endsWith(".pdf")) {
      return fail("Hanya berkas PDF yang diperbolehkan.", 422);
    }
    const base64 = data.dataUrl.slice("data:application/pdf;base64,".length);
    if (!base64 || !/^[A-Za-z0-9+/=\s]+$/.test(base64)) {
      return fail("Isi berkas PDF tidak valid.", 422);
    }
    const decoded = Buffer.from(base64, "base64");
    if (decoded.length === 0 || decoded.length > 5242880) {
      return fail("Ukuran berkas PDF maksimal 5 MB.", 422);
    }
    if (decoded.subarray(0, 5).toString("latin1") !== "%PDF-") {
      return fail("Berkas bukan PDF yang valid.", 422);
    }
    const id = `res-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
    const storagePath = saveResumeFile(id, data.dataUrl);
    const resume: Resume = {
      id,
      userId: user.id,
      fileName: data.fileName.replace(/[^a-zA-Z0-9._\-\s]/g, "_"),
      mimeType: "application/pdf",
      size: decoded.length,
      storagePath,
      ...(isRemoteDb() ? { dataUrl: data.dataUrl } : {}),
      createdAt: new Date().toISOString(),
    };
    const replaced = getDb().resumes.filter((r) => r.userId === user.id);
    await mutateDb((db) => {
      db.resumes = db.resumes.filter((r) => r.userId !== user.id);
      db.resumes.unshift(resume);
    });
    // Only delete old files after the metadata update succeeds.
    for (const old of replaced) deleteResumeFile(old);
    const { id: resumeId, userId, fileName, mimeType, size, createdAt } = resume;
    return ok({ resume: { id: resumeId, userId, fileName, mimeType, size, createdAt }, message: "CV berhasil diunggah." }, 201);
  } catch (error) {
    return handleError(error);
  }
}

export async function DELETE(request: Request) {
  try {
    const user = await requireUser(["job_seeker"]);
    const { searchParams } = new URL(request.url);
    const id = searchParams.get("id");
    const removed = getDb().resumes.filter((r) => r.userId === user.id && (!id || r.id === id));
    await mutateDb((db) => {
      db.resumes = db.resumes.filter((r) => !(r.userId === user.id && (!id || r.id === id)));
    });
    for (const resume of removed) deleteResumeFile(resume);
    return ok({ message: "CV berhasil dihapus." });
  } catch (error) {
    return handleError(error);
  }
}
