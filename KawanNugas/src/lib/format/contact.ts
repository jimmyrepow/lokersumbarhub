import { site } from "@/config/site";
import type { ConsultationFormState } from "@/types/consultation";

export function buildWhatsappConsultationMessage(form: ConsultationFormState): string {
  return [
    `Halo ${site.name}, saya ingin konsultasi.`,
    "",
    "Detail:",
    form.detail,
  ].join("\n");
}
