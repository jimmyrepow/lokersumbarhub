import { site } from "@/tugaskawan/config/site";
import type { ConsultationFormState } from "@/tugaskawan/types/consultation";

export function buildWhatsappConsultationMessage(form: ConsultationFormState): string {
  return [
    `Halo ${site.name}, saya ingin konsultasi.`,
    "",
    "Detail:",
    form.detail,
  ].join("\n");
}
