import { prisma } from "@/lib/prisma";
import { getAdminSession } from "@/tugaskawan/lib/auth/session";
import { getAdminChatIds } from "@/tugaskawan/lib/auth/telegram-admins";
import { handleApiError, jsonError, jsonOk, readJson, str } from "@/tugaskawan/lib/http/json";
import { validateBotPromoInput } from "@/tugaskawan/lib/validation/admin";
import {
  broadcastPromo,
  getBotSettings,
  getOrCreatePromo,
  sendPromoToChat,
  syncAppsScriptSchedule,
} from "@/tugaskawan/lib/services/bot";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    if (!(await getAdminSession())) return jsonError("Belum login.", 401);
    return jsonOk({ ok: true, ...(await getBotSettings()) });
  } catch (error) {
    return handleApiError(error);
  }
}

export async function PATCH(req: Request) {
  try {
    if (!(await getAdminSession())) return jsonError("Belum login.", 401);
    const body = await readJson(req);
    if (!body) return jsonError("Data tidak valid.", 400);
    const validation = validateBotPromoInput(body);
    if (!validation.ok) return jsonError(validation.error, 400);

    await prisma.botPromo.upsert({
      where: { id: "default" },
      update: validation.data,
      create: { id: "default", ...validation.data },
    });
    const scheduleSync = await syncAppsScriptSchedule();
    return jsonOk({ ok: true, scheduleSync, ...(await getBotSettings()) });
  } catch (error) {
    return handleApiError(error);
  }
}

export async function POST(req: Request) {
  try {
    if (!(await getAdminSession())) return jsonError("Belum login.", 401);
    const body = await readJson(req);
    const action = str(body?.action, 30);
    if (action === "test") {
      const chats = await getAdminChatIds();
      if (chats.length === 0) {
        return jsonError("Belum ada admin chat di database atau ADMIN_CHAT_IDS.", 400);
      }
      const promo = await getOrCreatePromo();
      const results = await Promise.all(
        chats.map((chatId) => sendPromoToChat(chatId, promo.message, promo.ctaUrl)),
      );
      return jsonOk({ ok: true, sent: results.filter((r) => r.ok).length, total: chats.length });
    }
    if (action === "broadcast") {
      const broadcastId = str(body?.broadcastId, 60) || undefined;
      const result = await broadcastPromo(broadcastId);
      return jsonOk({ ok: true, ...result });
    }
    if (action === "test_broadcast") {
      const chatId = str(body?.chatId, 40);
      const threadId = Number(body?.messageThreadId) || null;
      const message = str(body?.message, 3000);
      const ctaUrl = str(body?.ctaUrl, 500) || null;
      const promo = await getOrCreatePromo();
      if (!chatId) return jsonError("Chat ID tujuan wajib diisi.", 400);
      const result = await sendPromoToChat(chatId, message || promo.message, ctaUrl || promo.ctaUrl, threadId);
      return jsonOk({ ok: true, result });
    }
    return jsonError("Aksi tidak dikenal.", 400);
  } catch (error) {
    return handleApiError(error);
  }
}
