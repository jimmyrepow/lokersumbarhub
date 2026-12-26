import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { generateToken, signPayload, verifySignedPayload } from "./auth-crypto";
import { getFreshDb, mutateDb } from "./db";
import type { Role, User } from "./types";
import { getSiteUrl } from "./seo";

const COOKIE_NAME = "lsh_session";
const SESSION_TTL_MS = 7 * 86400000;

function getSecret(): string {
  const secret = process.env.SESSION_SECRET;
  if (secret && secret.length >= 32) return secret;
  if (process.env.NODE_ENV === "production") {
    throw new Error("SESSION_SECRET wajib diisi minimal 32 karakter di produksi.");
  }
  return "lokersumbarhub-local-dev-secret-change-in-production-32chars";
}

export type SessionPayload = {
  userId: string;
  role: Role;
  exp: number;
  nonce: string;
  ver: number;
};

export function createSessionToken(user: User): string {
  const payload: SessionPayload = {
    userId: user.id,
    role: user.role,
    exp: Date.now() + SESSION_TTL_MS,
    nonce: generateToken(8),
    ver: user.sessionVersion ?? 0,
  };
  const encoded = Buffer.from(JSON.stringify(payload)).toString("base64url");
  const signature = signPayload(encoded, getSecret());
  return `${encoded}.${signature}`;
}

export function parseSessionToken(token: string | undefined): SessionPayload | null {
  if (!token) return null;
  const [encoded, signature] = token.split(".");
  if (!encoded || !signature) return null;
  if (!verifySignedPayload(encoded, signature, getSecret())) return null;
  try {
    const payload = JSON.parse(Buffer.from(encoded, "base64url").toString("utf8")) as SessionPayload;
    if (!payload.userId || !payload.exp || payload.exp < Date.now()) return null;
    return payload;
  } catch {
    return null;
  }
}

export async function setSessionCookie(user: User): Promise<void> {
  const token = createSessionToken(user);
  const store = await cookies();
  store.set(COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production" && getSiteUrl().startsWith("https://"),
    path: "/",
    maxAge: Math.floor(SESSION_TTL_MS / 1000),
  });
}

export async function clearSessionCookie(): Promise<void> {
  const store = await cookies();
  store.delete(COOKIE_NAME);
}

export function getPublicUser(user: User): Omit<User, "passwordHash" | "resetToken" | "resetTokenExpires" | "verificationToken"> {
  const { passwordHash: _pw, resetToken: _rt, resetTokenExpires: _rte, verificationToken: _vt, ...safe } = user;
  void _pw; void _rt; void _rte; void _vt;
  return safe;
}

export async function getCurrentUser(): Promise<User | null> {
  const store = await cookies();
  const payload = parseSessionToken(store.get(COOKIE_NAME)?.value);
  if (!payload) return null;
  const db = await getFreshDb();
  const user = db.users.find((u) => u.id === payload.userId);
  if (!user || user.status !== "active" || user.role !== payload.role) return null;
  if (payload.ver !== (user.sessionVersion ?? 0)) return null;
  return user;
}

export async function requireUser(roles?: Role[]): Promise<User> {
  const user = await getCurrentUser();
  if (!user) throw new AuthError("Silakan masuk terlebih dahulu.", 401);
  if (roles && !roles.includes(user.role)) {
    throw new AuthError("Anda tidak memiliki akses ke halaman ini.", 403);
  }
  return user;
}

export function homeForRole(role: Role): string {
  return role === "admin" ? "/admin" : role === "employer" ? "/employer" : "/dashboard";
}

/** For server components: redirects to login or the role's home when access is not allowed. */
export async function requirePageUser(roles?: Role[]): Promise<User> {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  if (roles && !roles.includes(user.role)) redirect(homeForRole(user.role));
  return user;
}

export class AuthError extends Error {
  status: number;
  constructor(message: string, status = 400) {
    super(message);
    this.status = status;
  }
}

export async function touchLastLogin(userId: string) {
  await mutateDb((db) => {
    const user = db.users.find((u) => u.id === userId);
    if (user) {
      user.lastLoginAt = new Date().toISOString();
      user.updatedAt = user.lastLoginAt;
    }
  });
}
