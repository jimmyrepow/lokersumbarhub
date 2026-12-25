import { handleApiError, jsonError, jsonOk } from "@/tugaskawan/lib/http/json";
import { uploadImage } from "@/tugaskawan/lib/services/storage";

export const dynamic = "force-dynamic";

const attempts = new Map<string, { count: number; resetAt: number }>();
const WINDOW_MS = 15 * 60 * 1000;
const MAX_UPLOADS = 10;

export async function POST(req: Request) {
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
  const now = Date.now();
  const entry = attempts.get(ip);
  if (entry && entry.resetAt > now && entry.count >= MAX_UPLOADS) {
    return jsonError("Terlalu banyak unggahan. Coba lagi nanti.", 429);
  }

  try {
    const form = await req.formData();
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
