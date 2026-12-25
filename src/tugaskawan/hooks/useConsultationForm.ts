"use client";
import { useCallback, useState } from "react";
import { consultationMessages } from "@/tugaskawan/config/consultation";
import { postConsultation } from "@/tugaskawan/lib/api/consultation-client";
import { validateConsultationInput } from "@/tugaskawan/lib/validation/consultation";
import type { ConsultationFormState, FormStatus } from "@/tugaskawan/types/consultation";

const initialForm: ConsultationFormState = {
  detail: "",
};

export function useConsultationForm() {
  const [form, setForm] = useState<ConsultationFormState>(initialForm);
  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState<FormStatus | null>(null);

  const setField = useCallback(
    <K extends keyof ConsultationFormState>(key: K, value: ConsultationFormState[K]) => {
      setForm((current) => ({ ...current, [key]: value }));
    },
    [],
  );

  const resetForm = useCallback(() => setForm(initialForm), []);

  const submit = useCallback(
    async (event: React.FormEvent) => {
      event.preventDefault();
      setStatus(null);

      const validation = validateConsultationInput(form);
      if (!validation.ok) {
        setStatus({ type: "err", msg: validation.error });
        return;
      }

      setLoading(true);
      try {
        const result = await postConsultation(form);
        if (!result.ok) {
          setStatus({ type: "err", msg: result.error });
          return;
        }
        setStatus({ type: "ok", msg: consultationMessages.success });
        resetForm();
      } catch (error) {
        setStatus({
          type: "err",
          msg: error instanceof Error ? error.message : "Terjadi kesalahan.",
        });
      } finally {
        setLoading(false);
      }
    },
    [form, resetForm],
  );

  return { form, loading, status, setField, submit };
}
