import { getAdminSession } from "@/tugaskawan/lib/auth/session";
import { handleApiError, jsonError, jsonOk } from "@/tugaskawan/lib/http/json";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const admin = await getAdminSession();
    if (!admin) return jsonError("Belum login.", 401);
    return jsonOk({ ok: true, admin });
  } catch (error) {
    return handleApiError(error);
  }
}
