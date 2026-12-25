import { randomUUID } from "node:crypto";
import { createClient } from "@supabase/supabase-js";

const BUCKET = "uploads";
const ALLOWED_TYPES = new Set(["image/jpeg", "image/png", "image/webp"]);
const MAX_BYTES = 2 * 1024 * 1024;

function getClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SECRET_KEY;
  if (!url || !key) {
    throw new Error("Supabase URL atau SUPABASE_SECRET_KEY belum diisi.");
  }
  return createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } });
}

export async function uploadImage(file: File, folder: string): Promise<string> {
  if (!ALLOWED_TYPES.has(file.type)) {
    throw new Error("Format gambar harus JPG, PNG, atau WebP.");
  }
  if (file.size === 0 || file.size > MAX_BYTES) {
    throw new Error("Ukuran gambar maksimal 2 MB.");
  }

  const client = getClient();
  const { data: buckets, error: listError } = await client.storage.listBuckets();
  if (listError) throw new Error(`Gagal memeriksa bucket: ${listError.message}`);
  if (!buckets?.some((bucket) => bucket.name === BUCKET)) {
    const { error: createError } = await client.storage.createBucket(BUCKET, { public: true });
    if (createError && !/already exists|duplicate/i.test(createError.message)) {
      throw new Error(`Gagal menyiapkan bucket: ${createError.message}`);
    }
  }

  const ext = file.type === "image/jpeg" ? "jpg" : file.type === "image/png" ? "png" : "webp";
  const safeFolder = folder.replace(/[^a-z0-9-]/gi, "").toLowerCase() || "general";
  const path = `${safeFolder}/${Date.now()}-${randomUUID()}.${ext}`;
  const { error } = await client.storage.from(BUCKET).upload(path, file, {
    contentType: file.type,
    upsert: false,
  });
  if (error) throw new Error(`Gagal mengunggah gambar: ${error.message}`);

  const { data } = client.storage.from(BUCKET).getPublicUrl(path);
  if (!data?.publicUrl) throw new Error("Gagal mendapatkan URL gambar.");
  return data.publicUrl;
}
