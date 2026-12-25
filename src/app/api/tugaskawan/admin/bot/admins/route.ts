import { prisma } from "@/lib/prisma";
import { getAdminSession } from "@/tugaskawan/lib/auth/session";
import { getAdminChatIds } from "@/tugaskawan/lib/auth/telegram-admins";
import { handleApiError, jsonError, jsonOk, readJson, str } from "@/tugaskawan/lib/http/json";
import { validateBotAdminInput, validateBotAdminUpdateInput } from "@/tugaskawan/lib/validation/admin";
import { addBotAdmin, removeBotAdmin, sendPromoToChat, updateBotAdmin } from "@/tugaskawan/lib/services/bot";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    if (!(await getAdminSession())) return jsonError("Belum login.", 401);
    const [admins, effective] = await Promise.all([
      prisma.botAdmin.findMany({ orderBy: { createdAt: "asc" } }),
      getAdminChatIds(),
    ]);
    return jsonOk({ ok: true, admins, effective });
  } catch (error) {
    return handleApiError(error);
  }
}

export async function POST(req: Request) {
  try {
    if (!(await getAdminSession())) return jsonError("Belum login.", 401);
    const body = await readJson(req);
    if (!body) return jsonError("Data tidak valid.", 400);
    const validation = validateBotAdminInput(body);
    if (!validation.ok) return jsonError(validation.error, 400);
    const admin = await addBotAdmin(validation.data);
    if (admin.chatId) {
      await sendPromoToChat(
        admin.chatId,
        "✅ Anda terdaftar sebagai admin bot TugasKawan. Tekan 📊 Menu atau ketik /menu untuk mulai.",
        null,
      ).catch(() => undefined);
    }
    return jsonOk({ ok: true, admin, effective: await getAdminChatIds() }, 201);
  } catch (error) {
    return handleApiError(error);
  }
}

export async function PATCH(req: Request) {
  try {
    if (!(await getAdminSession())) return jsonError("Belum login.", 401);
    const body = await readJson(req);
    if (!body) return jsonError("Data tidak valid.", 400);
    const validation = validateBotAdminUpdateInput(body);
    if (!validation.ok) return jsonError(validation.error, 400);
    const admin = await updateBotAdmin(validation.data);
    return jsonOk({ ok: true, admin, effective: await getAdminChatIds() });
  } catch (error) {
    return handleApiError(error);
  }
}

export async function DELETE(req: Request) {
  try {
    if (!(await getAdminSession())) return jsonError("Belum login.", 401);
    const body = await readJson(req);
    const identifier = str(body?.id, 60) || str(body?.chatId, 60) || str(body?.username, 60);
    if (!identifier) return jsonError("Admin wajib dipilih.", 400);
    await removeBotAdmin(identifier);
    return jsonOk({ ok: true, effective: await getAdminChatIds() });
  } catch (error) {
    return handleApiError(error);
  }
}
