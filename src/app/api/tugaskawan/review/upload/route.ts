import { prisma } from "@/lib/prisma";
import { handleApiError, jsonError, jsonOk } from "@/tugaskawan/lib/http/json";
import { uploadImage } from "@/tugaskawan/lib/services/storage";

export const dynamic = "force-dynamic";

const attempts = new Map<string, { count: number; resetAt: number }>();
const WINDOW_MS = 15 * 60 * 1000;
const MAX_UPLOADS = 10;
let lastSweep = 0;

function sweep(now: number) {
  if (now - lastSweep < 60000) return;
  lastSweep = now;
  for (const [key, value] of attempts) {
    if (value.resetAt <= now) attempts.delete(key);
  }
}

export async function POST(req: Request) {
  const ip = req.headers.get("x-forwarded-for")?.split(",").pop()?.trim().slice(0, 64) || "local";
  const now = Date.now();
  sweep(now);
  const entry = attempts.get(ip);
  if (entry && entry.resetAt > now && entry.count >= MAX_UPLOADS) {
    return jsonError("Terlalu banyak unggahan. Coba lagi nanti.", 429);
  }

  try {
    const form = await req.formData();
    const token = String(form.get("token") ?? "").trim();
    if (!token) return jsonError("Token review wajib diisi.", 403);

    const review = await prisma.reviewRequest.findUnique({ where: { token }, select: { status: true } });
    if (!review) return jsonError("Tautan review tidak ditemukan.", 404);
    if (review.status === "REPLIED" || review.status === "CANCELLED") {
      return jsonError("Tautan review sudah tidak aktif.", 409);
    }

    const file = form.get("file");
    if (!(file instanceof File)) return jsonError("File gambar wajib diunggah.", 400);
    const url = await uploadImage(file, "reviews");
    attempts.set(ip, {
      count: entry && entry.resetAt > now ? entry.count + 1 : 1,
      resetAt: now + WINDOW_MS,
    });
    return jsonOk({ ok: true, url });
  } catch (error) {
    return handleApiError(error, "Gagal mengunggah gambar. Pastikan format JPG/PNG/WebP maks 2 MB.");
  }
}
