import { prisma } from "@/lib/prisma";
import { formatLeadMessage, sendTelegramMessage } from "@/tugaskawan/lib/services/telegram";
import { validateConsultationInput } from "@/tugaskawan/lib/validation/consultation";
import type { ConsultationRecord, TelegramNotificationStatus } from "@/tugaskawan/types/consultation";

export type ConsultationServiceResult =
  | { ok: true; lead: ConsultationRecord; telegram: TelegramNotificationStatus }
  | { ok: false; error: string; status: 400 };

async function notifyLead(lead: ConsultationRecord): Promise<TelegramNotificationStatus> {
  try {
    const result = await sendTelegramMessage(formatLeadMessage(lead));
    if (!result.ok && !result.skipped) {
      console.error("Telegram notify failed:", result.reason);
    }
    return { sent: result.ok, ...(result.skipped ? { skipped: true } : {}) };
  } catch (error) {
    console.error("Telegram notify exception:", error);
    return { sent: false };
  }
}

export async function createConsultation(
  raw: unknown,
): Promise<ConsultationServiceResult> {
  const validation = validateConsultationInput(raw);
  if (!validation.ok) {
    return { ok: false, error: validation.error, status: 400 };
  }

  const lead = await prisma.lead.create({
    data: {
      detail: validation.data.detail,
      source: validation.data.source,
    },
    select: {
      id: true,
      createdAt: true,
      detail: true,
    },
  });

  const telegram = await notifyLead(lead);
  return { ok: true, lead, telegram };
}
