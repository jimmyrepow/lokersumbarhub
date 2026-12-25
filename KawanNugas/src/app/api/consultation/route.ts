import { consultationMessages } from "@/config/consultation";
import { apiError, apiSuccess } from "@/lib/http/api-response";
import { createConsultation } from "@/lib/services/consultation";

export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  try {
    const body = await req.json().catch(() => ({}));
    const result = await createConsultation(body);

    if (!result.ok) {
      return apiError(result.error, result.status);
    }

    return apiSuccess({
      ok: true,
      id: result.lead.id,
      telegram: result.telegram,
    });
  } catch (error) {
    console.error("consultation POST error", error);
    return apiError(consultationMessages.saveFailed, 500);
  }
}
