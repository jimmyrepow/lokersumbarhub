import { clearSessionCookie, getCurrentUser, getPublicUser } from "@/lib/auth";
import { handleError, ok } from "@/lib/api";

export async function POST() {
  try {
    await clearSessionCookie();
    return ok({ message: "Berhasil keluar." });
  } catch (error) {
    return handleError(error);
  }
}

/** Kept for backwards compatibility; prefer GET /api/auth/me for session checks. */
export async function GET() {
  const user = await getCurrentUser();
  return ok({ user: user ? getPublicUser(user) : null });
}
