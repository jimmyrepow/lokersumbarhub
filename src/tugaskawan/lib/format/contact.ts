import { site } from "@/tugaskawan/config/site";
import type { ConsultationFormState } from "@/tugaskawan/types/consultation";

export function buildWhatsappConsultationMessage(form: ConsultationFormState, brand: string = site.name): string {
  return [
    `Halo ${brand}, saya ingin konsultasi.`,
    "",
    "Detail:",
    form.detail,
  ].join("\n");
}
