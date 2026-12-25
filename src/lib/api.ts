import { NextResponse } from "next/server";
import { ZodError } from "zod";
import { AuthError } from "./auth";

const rateBuckets = new Map<string, { count: number; resetAt: number }>();
let lastSweep = 0;

function sweepBuckets(now: number) {
  if (now - lastSweep < 60000) return;
  lastSweep = now;
  for (const [key, bucket] of rateBuckets) {
    if (bucket.resetAt < now) rateBuckets.delete(key);
  }
}

export function rateLimit(key: string, limit = 30, windowMs = 60000): boolean {
  const now = Date.now();
  sweepBuckets(now);
  const bucket = rateBuckets.get(key);
  if (!bucket || bucket.resetAt < now) {
    rateBuckets.set(key, { count: 1, resetAt: now + windowMs });
    return true;
  }
  if (bucket.count >= limit) return false;
  bucket.count += 1;
  return true;
}

export function getClientIp(request: Request): string {
  const realIp = request.headers.get("x-real-ip")?.trim();
  if (realIp) return realIp.slice(0, 64);
  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) {
    // Use the last address added by the proxy; client-supplied leading values can be spoofed.
    const parts = forwarded.split(",").map((part) => part.trim()).filter(Boolean);
    const last = parts[parts.length - 1];
    if (last) return last.slice(0, 64);
  }
  return "local";
}

export function ok<T>(data: T, status = 200) {
  return NextResponse.json({ ok: true, data }, { status });
}

export function fail(message: string, status = 400, fieldErrors?: Record<string, string>) {
  return NextResponse.json({ ok: false, error: message, fieldErrors }, { status });
}

export function handleError(error: unknown) {
  if (error instanceof AuthError) return fail(error.message, error.status);
  if (error instanceof ZodError) {
    const fieldErrors: Record<string, string> = {};
    for (const issue of error.issues) {
      const key = issue.path.join(".") || "form";
      if (!fieldErrors[key]) fieldErrors[key] = issue.message;
    }
    return fail("Periksa kembali data yang Anda masukkan.", 422, fieldErrors);
  }
  console.error("[API]", error);
  return fail("Terjadi kesalahan pada server. Silakan coba beberapa saat lagi.", 500);
}

export async function readJson(request: Request): Promise<unknown> {
  try {
    return await request.json();
  } catch {
    throw new AuthError("Format permintaan tidak valid.", 400);
  }
}
