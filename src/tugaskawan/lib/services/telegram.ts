import type { TelegramNotificationResult } from "@/tugaskawan/types/consultation";
import { getAdminChatIds } from "@/tugaskawan/lib/auth/telegram-admins";

export type LeadNotification = {
  id: string;
  detail: string;
};

export type TelegramConfig = {
  token: string;
  chatId: string;
};

export function getTelegramConfig(): TelegramConfig | null {
  // Config minimal untuk kirim pesan: cukup token. Chat tujuan ditentukan per admin/subscriber.
  const token = process.env.TELEGRAM_BOT_TOKEN;
  if (!token) return null;
  return { token, chatId: "" };
}

export function formatLeadMessage(lead: LeadNotification): string {
  return [
    "📩 LEAD BARU - TugasKawan by SUMBARHUB",
    "",
    `ID: ${lead.id}`,
    "",
    "Detail:",
    lead.detail,
  ].join("\n");
}

async function sendToChat(
  token: string,
  chatId: string,
  text: string,
  extra?: Record<string, unknown>,
): Promise<TelegramNotificationResult> {
  try {
    const response = await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        chat_id: chatId,
        text,
        disable_web_page_preview: true,
        ...(extra || {}),
      }),
      cache: "no-store",
    });

    const data = (await response.json().catch(() => ({}))) as {
      ok?: boolean;
      description?: string;
    };

    if (!response.ok || !data?.ok) {
      return {
        ok: false,
        skipped: false,
        reason: data?.description || `Telegram HTTP ${response.status}`,
      };
    }

    return { ok: true, skipped: false };
  } catch (error) {
    return {
      ok: false,
      skipped: false,
      reason: error instanceof Error ? error.message : "Telegram request error",
    };
  }
}

export async function sendTelegramMessage(
  text: string,
  chatIdOverride?: string,
  extra?: Record<string, unknown>,
): Promise<TelegramNotificationResult> {
  const token = process.env.TELEGRAM_BOT_TOKEN;
  if (!token) {
    return { ok: false, skipped: true, reason: "TELEGRAM_BOT_TOKEN belum diisi" };
  }

  const explicitChatId = String(chatIdOverride || "").trim();
  let targets: string[] = [];
  if (explicitChatId) {
    targets = [explicitChatId];
  } else {
    try {
      targets = await getAdminChatIds();
    } catch {
      targets = [];
    }
  }
  if (targets.length === 0) {
    return {
      ok: false,
      skipped: true,
      reason: explicitChatId ? "Chat ID tujuan kosong" : "Belum ada admin Telegram yang terdaftar",
    };
  }

  let lastReason = "Telegram request error";
  for (const chatId of targets) {
    const result = await sendToChat(token, chatId, text, extra);
    if (result.ok) return result;
    if (result.reason) lastReason = result.reason;
  }
  return { ok: false, skipped: false, reason: lastReason };
}

export async function sendTelegramToAdmins(text: string): Promise<void> {
  const chatIds = await getAdminChatIds();
  await Promise.all(chatIds.map((chatId) => sendTelegramMessage(text, chatId).catch(() => undefined)));
}
