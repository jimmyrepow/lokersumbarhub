import { prisma } from "@/lib/prisma";
import { getAdminSession } from "@/tugaskawan/lib/auth/session";
import { handleApiError, jsonError, jsonOk, readJson, str } from "@/tugaskawan/lib/http/json";

export const dynamic = "force-dynamic";

const statuses = new Set(["NEW", "CONTACTED", "IN_PROGRESS", "DONE", "CANCELLED"]);

export async function GET() {
  try {
    if (!(await getAdminSession())) return jsonError("Belum login.", 401);
    const leads = await prisma.lead.findMany({ orderBy: { createdAt: "desc" }, take: 200 });
    return jsonOk({ ok: true, leads });
  } catch (error) {
    return handleApiError(error);
  }
}

export async function PATCH(req: Request) {
  try {
    if (!(await getAdminSession())) return jsonError("Belum login.", 401);
    const body = await readJson(req);
    const id = str(body?.id, 64);
    const status = str(body?.status, 30);
    if (!id || !statuses.has(status)) return jsonError("Status tidak valid.", 400);

    const lead = await prisma.lead.update({
      where: { id },
      data: { status: status as "NEW" | "CONTACTED" | "IN_PROGRESS" | "DONE" | "CANCELLED" },
    });
    return jsonOk({ ok: true, lead });
  } catch (error) {
    return handleApiError(error);
  }
}

export async function DELETE(req: Request) {
  try {
    if (!(await getAdminSession())) return jsonError("Belum login.", 401);
    const body = await readJson(req);
    const id = str(body?.id, 64);
    if (!id) return jsonError("ID tidak valid.", 400);

    await prisma.lead.delete({ where: { id } });
    return jsonOk({ ok: true });
  } catch (error) {
    return handleApiError(error);
  }
}
