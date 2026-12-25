import { getClientIp, rateLimit } from "@/lib/api";
import { consultationMessages } from "@/tugaskawan/config/consultation";
import { apiError, apiSuccess } from "@/tugaskawan/lib/http/api-response";
import { createConsultation } from "@/tugaskawan/lib/services/consultation";

export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  try {
    const ip = getClientIp(req);
    if (!rateLimit(`consultation:${ip}`, 5, 10 * 60 * 1000)) {
      return apiError("Terlalu banyak permintaan. Coba lagi beberapa menit.", 429);
    }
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
