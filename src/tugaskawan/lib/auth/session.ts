import { createHmac, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";
import { prisma } from "@/lib/prisma";
import { ensureSingleAdmin } from "./bootstrap";

export const SESSION_COOKIE = "tk_admin_session";
const SESSION_TTL_SECONDS = 60 * 60 * 24 * 7;

export type AdminSession = {
  id: string;
  username: string;
};

function getSessionSecret(): string {
  const secret = process.env.ADMIN_SESSION_SECRET || process.env.SUPABASE_SECRET_KEY;
  if (!secret) {
    throw new Error("ADMIN_SESSION_SECRET atau SUPABASE_SECRET_KEY belum diisi.");
  }
  return secret;
}

function sign(payload: string): string {
  return createHmac("sha256", getSessionSecret()).update(payload).digest("base64url");
}

export function createSessionToken(admin: AdminSession): string {
  const payload = Buffer.from(
    JSON.stringify({ ...admin, exp: Math.floor(Date.now() / 1000) + SESSION_TTL_SECONDS }),
  ).toString("base64url");
  return `${payload}.${sign(payload)}`;
}

export function verifySessionToken(token: string | undefined): AdminSession | null {
  if (!token) return null;
  const parts = token.split(".");
  if (parts.length !== 2) return null;
  const [payload, signature] = parts;
  const expected = Buffer.from(sign(payload), "utf8");
  const actual = Buffer.from(signature, "utf8");
  if (expected.length !== actual.length || !timingSafeEqual(expected, actual)) return null;

  try {
    const data = JSON.parse(Buffer.from(payload, "base64url").toString("utf8")) as {
      id?: unknown;
      username?: unknown;
      exp?: unknown;
    };
    if (typeof data.id !== "string" || typeof data.username !== "string") return null;
    if (typeof data.exp !== "number" || data.exp < Math.floor(Date.now() / 1000)) return null;
    return { id: data.id, username: data.username };
  } catch {
    return null;
  }
}

export function getSessionCookieOptions() {
  const secure =
    process.env.ADMIN_COOKIE_SECURE === "false"
      ? false
      : process.env.ADMIN_COOKIE_SECURE === "true"
        ? true
        : process.env.NODE_ENV === "production";
  return {
    httpOnly: true,
    sameSite: "lax" as const,
    secure,
    path: "/",
    maxAge: SESSION_TTL_SECONDS,
  };
}

export async function getAdminSession(): Promise<AdminSession | null> {
  const store = await cookies();
  const token = store.get(SESSION_COOKIE)?.value;
  const session = verifySessionToken(token);
  if (!session) return null;

  try {
    await ensureSingleAdmin();
    const admin = await prisma.admin.findUnique({
      where: { id: session.id },
      select: { id: true, username: true },
    });
    return admin;
  } catch (error) {
    console.error("getAdminSession error:", error);
    return null;
  }
}
