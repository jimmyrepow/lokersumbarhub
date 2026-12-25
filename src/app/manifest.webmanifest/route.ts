import type { NextRequest } from "next/server";
import { manifestGetResponse, manifestHeadResponse, manifestOptionsResponse } from "@/lib/manifest-response";

export const dynamic = "force-dynamic";

export function GET(request: NextRequest) {
  return manifestGetResponse(request);
}

export function HEAD(request: NextRequest) {
  return manifestHeadResponse(request);
}

export function OPTIONS(request: NextRequest) {
  return manifestOptionsResponse(request);
}
