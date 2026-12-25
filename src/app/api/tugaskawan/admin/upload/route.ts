import { getAdminSession } from "@/tugaskawan/lib/auth/session";
import { handleApiError, jsonError, jsonOk } from "@/tugaskawan/lib/http/json";
import { uploadImage } from "@/tugaskawan/lib/services/storage";

export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  try {
    const admin = await getAdminSession();
    if (!admin) return jsonError("Belum login.", 401);

    const form = await req.formData();
    const file = form.get("file");
    const folder = String(form.get("folder") ?? "general");
    if (!(file instanceof File)) return jsonError("File gambar wajib diunggah.", 400);
    const url = await uploadImage(file, folder);
    return jsonOk({ ok: true, url });
  } catch (error) {
    return handleApiError(error, "Gagal mengunggah gambar. Pastikan format JPG/PNG/WebP maks 2 MB.");
  }
}
