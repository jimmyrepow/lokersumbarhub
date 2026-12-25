import { NextResponse, type NextRequest } from "next/server";
import { getDb } from "./db";
import { getRequestOrigin, resolveWebManifest, sanitizeWebManifest, defaultWebManifest } from "./manifest";
import { getSiteUrl } from "./seo";

function corsHeaders(request: NextRequest): Record<string, string> {
  const origin = request.headers.get("origin");
  const host = (request.headers.get("x-forwarded-host") || request.headers.get("host") || "").split(",")[0].trim();
  let sameOrigin = false;

  if (origin && host) {
    try {
      sameOrigin = new URL(origin).host === host;
    } catch {
      sameOrigin = false;
    }
  }

  if (sameOrigin && origin) {
    return {
      "Access-Control-Allow-Origin": origin,
      "Access-Control-Allow-Credentials": "true",
      "Timing-Allow-Origin": origin,
      Vary: "Origin",
    };
  }
  return {
    "Access-Control-Allow-Origin": "*",
    "Timing-Allow-Origin": "*",
  };
}

export function manifestHeaders(request: NextRequest): Record<string, string> {
  return {
    "Content-Type": "application/manifest+json; charset=utf-8",
    "Cache-Control": "public, max-age=60, stale-while-revalidate=300",
    ...corsHeaders(request),
  };
}

export function buildLiveManifest(request: NextRequest) {
  const stored = sanitizeWebManifest(getDb().webManifest) ?? defaultWebManifest();
  const origin = getRequestOrigin(request, getSiteUrl());
  return resolveWebManifest(stored, origin);
}

export function manifestGetResponse(request: NextRequest) {
  return NextResponse.json(buildLiveManifest(request), { headers: manifestHeaders(request) });
}

export function manifestHeadResponse(request: NextRequest) {
  return new NextResponse(null, { headers: manifestHeaders(request) });
}

export function manifestOptionsResponse(request: NextRequest) {
  return new NextResponse(null, {
    status: 204,
    headers: { Allow: "GET, HEAD, OPTIONS", ...corsHeaders(request) },
  });
}
