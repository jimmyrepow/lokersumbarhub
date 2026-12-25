import { NextResponse } from "next/server";

export function jsonOk<T>(data: T, status = 200) {
  return NextResponse.json(data, { status });
}

export function jsonError(error: string, status = 400) {
  return NextResponse.json({ ok: false, error }, { status });
}

export async function readJson(raw: Request): Promise<Record<string, unknown> | null> {
  try {
    const body = await raw.json();
    return body && typeof body === "object" && !Array.isArray(body)
      ? (body as Record<string, unknown>)
      : null;
  } catch {
    return null;
  }
}

export function str(value: unknown, maxLength = 2000): string {
  return String(value ?? "").trim().slice(0, maxLength);
}

export function handleApiError(error: unknown, fallback = "Terjadi kesalahan server. Coba lagi.") {
  console.error("API error:", error);
  const code =
    error && typeof error === "object" && "code" in error
      ? String((error as { code?: unknown }).code)
      : "";
  if (code === "P2025") return jsonError("Data tidak ditemukan.", 404);
  if (code === "P2002") return jsonError("Data dengan nilai tersebut sudah ada.", 409);
  if (code === "P2003") return jsonError("Data terkait tidak ditemukan.", 400);
  return jsonError(fallback, 500);
}
