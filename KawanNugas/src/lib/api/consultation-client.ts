import type { ConsultationFormState, ConsultationResponse } from "@/types/consultation";

export async function postConsultation(
  payload: ConsultationFormState,
): Promise<ConsultationResponse> {
  const response = await fetch("/api/consultation", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });

  const data = (await response.json().catch(() => null)) as ConsultationResponse | null;
  if (!response.ok || !data) {
    return { ok: false, error: data && !data.ok ? data.error : "Gagal mengirim." };
  }
  return data;
}
