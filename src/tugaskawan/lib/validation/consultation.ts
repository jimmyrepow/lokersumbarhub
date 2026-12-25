import { consultationLimits, consultationMessages } from "@/tugaskawan/config/consultation";
import type { ConsultationPayload } from "@/tugaskawan/types/consultation";

export type ConsultationValidationResult =
  | { ok: true; data: ConsultationPayload }
  | { ok: false; error: string };

export function sanitizeText(value: unknown, maxLength: number): string {
  return String(value ?? "").trim().slice(0, maxLength);
}

export function validateConsultationInput(raw: unknown): ConsultationValidationResult {
  const body = (raw && typeof raw === "object" ? raw : {}) as Record<string, unknown>;
  const detail = sanitizeText(body.detail, consultationLimits.detail);

  if (detail.length < consultationLimits.minDetail) {
    return { ok: false, error: consultationMessages.detailTooShort };
  }

  return {
    ok: true,
    data: {
      detail,
      source: "website",
    },
  };
}
