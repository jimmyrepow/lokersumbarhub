import { prisma } from "@/lib/prisma";

export function normalizeTelegramHandle(value?: string | null): string | null {
  const clean = String(value ?? "").trim().replace(/^@/, "").toLowerCase();
  return /^[a-z0-9_]{4,32}$/.test(clean) ? clean : null;
}

export async function getAdminChatIds(): Promise<string[]> {
  // Sumber utama admin adalah database (tabel BotAdmin).
  // Env hanya fallback darurat bila DB belum bisa diakses.
  try {
    const rows = await prisma.botAdmin.findMany({
      where: { chatId: { not: null } },
      select: { chatId: true },
    });
    const ids = rows.map((row) => row.chatId).filter((id): id is string => Boolean(id));
    if (ids.length > 0) return Array.from(new Set(ids));
  } catch {
    // fallback ke env di bawah
  }
  return (process.env.ADMIN_CHAT_IDS || process.env.TELEGRAM_CHAT_ID || "")
    .split(",")
    .map((id) => id.trim())
    .filter(Boolean);
}

export async function isTelegramAdmin(
  chatId?: string | number | null,
  username?: string | null,
): Promise<boolean> {
  const ids = await getAdminChatIds();
  if (chatId !== null && chatId !== undefined && ids.includes(String(chatId))) return true;
  const handle = normalizeTelegramHandle(username);
  if (!handle) return false;
  try {
    const row = await prisma.botAdmin.findUnique({ where: { username: handle }, select: { id: true } });
    return Boolean(row);
  } catch {
    return false;
  }
}
