import { NextResponse } from "next/server";
import type { ConsultationResponse } from "@/tugaskawan/types/consultation";

export function apiSuccess(data: Extract<ConsultationResponse, { ok: true }>) {
  return NextResponse.json<ConsultationResponse>(data);
}

export function apiError(error: string, status: number) {
  return NextResponse.json<ConsultationResponse>({ ok: false, error }, { status });
}
