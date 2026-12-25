import { prisma } from "@/lib/prisma";
import { getAdminSession } from "@/tugaskawan/lib/auth/session";
import { handleApiError, jsonError, jsonOk, readJson, str } from "@/tugaskawan/lib/http/json";
import { validateBotBroadcastInput } from "@/tugaskawan/lib/validation/admin";
import { broadcastPromo } from "@/tugaskawan/lib/services/bot";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    if (!(await getAdminSession())) return jsonError("Belum login.", 401);
    return jsonOk({ ok: true, broadcasts: await prisma.botBroadcast.findMany({ orderBy: { updatedAt: "desc" } }) });
  } catch (error) {
    return handleApiError(error);
  }
}

export async function POST(req: Request) {
  try {
    if (!(await getAdminSession())) return jsonError("Belum login.", 401);
    const body = await readJson(req);
    if (!body) return jsonError("Data tidak valid.", 400);
    if (body.action === "send") {
      const id = str(body.id, 60);
      if (!id) return jsonError("ID broadcast wajib diisi.", 400);
      return jsonOk({ ok: true, ...(await broadcastPromo(id)) });
    }
    const validation = validateBotBroadcastInput(body);
    if (!validation.ok) return jsonError(validation.error, 400);
    const broadcast = await prisma.botBroadcast.create({ data: validation.data });
    return jsonOk({ ok: true, broadcast }, 201);
  } catch (error) {
    return handleApiError(error);
  }
}

export async function PATCH(req: Request) {
  try {
    if (!(await getAdminSession())) return jsonError("Belum login.", 401);
    const body = await readJson(req);
    if (!body) return jsonError("Data tidak valid.", 400);
    const id = str(body.id, 60);
    if (!id) return jsonError("ID broadcast wajib diisi.", 400);
    const validation = validateBotBroadcastInput(body);
    if (!validation.ok) return jsonError(validation.error, 400);
    const broadcast = await prisma.botBroadcast.update({ where: { id }, data: validation.data });
    return jsonOk({ ok: true, broadcast });
  } catch (error) {
    return handleApiError(error);
  }
}

export async function DELETE(req: Request) {
  try {
    if (!(await getAdminSession())) return jsonError("Belum login.", 401);
    const body = await readJson(req);
    const id = str(body?.id, 60);
    if (!id) return jsonError("ID broadcast wajib diisi.", 400);
    await prisma.botBroadcast.delete({ where: { id } });
    return jsonOk({ ok: true });
  } catch (error) {
    return handleApiError(error);
  }
}
