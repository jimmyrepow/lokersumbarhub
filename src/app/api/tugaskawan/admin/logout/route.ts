import { NextResponse } from "next/server";
import { getSessionCookieOptions, SESSION_COOKIE } from "@/tugaskawan/lib/auth/session";

export async function POST() {
  const response = NextResponse.json({ ok: true });
  response.cookies.set(SESSION_COOKIE, "", { ...getSessionCookieOptions(), maxAge: 0 });
  return response;
}
