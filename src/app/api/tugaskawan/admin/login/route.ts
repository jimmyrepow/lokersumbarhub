import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { ensureSingleAdmin } from "@/tugaskawan/lib/auth/bootstrap";
import { verifyPassword } from "@/tugaskawan/lib/auth/password";
import { createSessionToken, getSessionCookieOptions, SESSION_COOKIE } from "@/tugaskawan/lib/auth/session";
import { handleApiError, jsonError, readJson, str } from "@/tugaskawan/lib/http/json";

const attempts = new Map<string, { count: number; resetAt: number }>();
const WINDOW_MS = 15 * 60 * 1000;
const MAX_ATTEMPTS = 12;

export async function POST(req: Request) {
  try {
    await ensureSingleAdmin();
    const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
    const now = Date.now();
    const entry = attempts.get(ip);
    if (entry && entry.resetAt > now && entry.count >= MAX_ATTEMPTS) {
      return jsonError("Terlalu banyak percobaan. Coba lagi beberapa menit.", 429);
    }

    const body = await readJson(req);
    if (!body) return jsonError("Data login tidak valid.", 400);

    const username = str(body.username, 80);
    const password = String(body.password ?? "");
    if (!username || !password) return jsonError("Username dan password wajib diisi.", 400);

    const admin = await prisma.admin.findUnique({ where: { username } });
    const valid = admin ? await verifyPassword(password, admin.passwordHash) : false;
    if (!admin || !valid) {
      attempts.set(ip, {
        count: entry && entry.resetAt > now ? entry.count + 1 : 1,
        resetAt: now + WINDOW_MS,
      });
      return jsonError("Username atau password salah.", 401);
    }

    attempts.delete(ip);
    const token = createSessionToken({ id: admin.id, username: admin.username });
    const response = NextResponse.json({ ok: true, username: admin.username });
    response.cookies.set(SESSION_COOKIE, token, getSessionCookieOptions());
    return response;
  } catch (error) {
    return handleApiError(error, "Gagal memproses login. Coba lagi.");
  }
}
