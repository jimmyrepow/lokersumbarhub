import { AuthError } from "./auth";

const TELEGRAM_API = "https://api.telegram.org/bot";

export type TelegramTarget = {
  input: string;
  chatId: string;
  username: string | null;
  kind: "id" | "username";
};

export function getTelegramBotToken(): string {
  return (process.env.TELEGRAM_BOT_TOKEN || "").trim();
}

export function normalizePhone(raw: string): string {
  const digits = String(raw || "").replace(/\D/g, "");
  if (!digits) throw new AuthError("Nomor HP / Telepon wajib diisi.", 422);
  let normalized = digits;
  if (normalized.startsWith("0")) normalized = `62${normalized.slice(1)}`;
  else if (normalized.startsWith("8")) normalized = `62${normalized}`;
  if (!/^62\d{8,13}$/.test(normalized)) {
    throw new AuthError("Nomor HP / Telepon tidak valid. Gunakan nomor aktif seperti 081234567890.", 422);
  }
  return normalized;
}

export function parseTelegramInput(raw: string): { kind: "id" | "username"; value: string } {
  const cleaned = String(raw || "").trim().replace(/^@+/, "");
  if (/^\d{5,15}$/.test(cleaned)) return { kind: "id", value: cleaned };
  if (/^[A-Za-z0-9_]{3,32}$/.test(cleaned)) return { kind: "username", value: cleaned };
  throw new AuthError("ID Telegram tidak valid. Masukkan angka ID (contoh: 123456789) atau username tanpa @.", 422);
}

async function telegramApi<T>(method: string, body: Record<string, unknown>): Promise<T> {
  const token = getTelegramBotToken();
  if (!token) throw new AuthError("Bot Telegram belum dikonfigurasi. Hubungi administrator.", 503);

  let response: Response;
  try {
    response = await fetch(`${TELEGRAM_API}${token}/${method}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
      cache: "no-store",
      signal: AbortSignal.timeout(10000),
    });
  } catch {
    throw new AuthError("Gagal terhubung ke Telegram. Coba beberapa saat lagi.", 502);
  }

  const json = (await response.json().catch(() => ({}))) as {
    ok?: boolean;
    result?: T;
    description?: string;
  };

  if (!response.ok || !json.ok) {
    throw new AuthError(
      `Telegram menolak permintaan: ${json.description || `HTTP ${response.status}`}`,
      502,
    );
  }
  return json.result as T;
}

export async function resolveTelegramTarget(raw: string): Promise<TelegramTarget> {
  const parsed = parseTelegramInput(raw);
  if (parsed.kind === "id") {
    return { input: raw.trim(), chatId: parsed.value, username: null, kind: "id" };
  }

  try {
    const chat = await telegramApi<{ id: number; username?: string }>("getChat", {
      chat_id: `@${parsed.value}`,
    });
    if (chat?.id) {
      return {
        input: raw.trim(),
        chatId: String(chat.id),
        username: chat.username || parsed.value,
        kind: "username",
      };
    }
  } catch {
    const { prisma } = await import("./prisma");
    const subscriber = await prisma.botSubscriber.findFirst({
      where: { username: { equals: parsed.value, mode: "insensitive" } },
      select: { chatId: true, username: true },
    });
    if (subscriber) {
      return {
        input: raw.trim(),
        chatId: subscriber.chatId,
        username: subscriber.username || parsed.value,
        kind: "username",
      };
    }
    const admin = await prisma.botAdmin.findFirst({
      where: { username: { equals: parsed.value, mode: "insensitive" } },
      select: { chatId: true, username: true },
    });
    if (admin?.chatId) {
      return {
        input: raw.trim(),
        chatId: admin.chatId,
        username: admin.username || parsed.value,
        kind: "username",
      };
    }
    throw new AuthError(
      "Username Telegram belum dapat dihubungi bot. Ketik /start ke bot lalu gunakan ID angka dari /chatid.",
      400,
    );
  }

  throw new AuthError(
    "Username Telegram belum dapat dihubungi bot. Ketik /start ke bot lalu gunakan ID angka dari /chatid.",
    400,
  );
}

export function formatOtpMessage(code: string, purpose: "REGISTER" | "LOGIN", fullName?: string): string {
  const heading = purpose === "REGISTER" ? "Pendaftaran Akun SUMBARHUB" : "Masuk ke Akun SUMBARHUB";
  const greeting = fullName ? `Halo ${fullName},` : "Halo,";
  return [
    heading,
    "",
    greeting,
    "",
    `Kode OTP Anda: ${code}`,
    "",
    "Kode ini berlaku selama 5 menit. Jangan bagikan kode ini kepada siapa pun, termasuk administrator.",
    "",
    "Jika Anda tidak meminta kode ini, abaikan pesan ini.",
  ].join("\n");
}

export async function sendTelegramOtp(
  chatId: string,
  code: string,
  purpose: "REGISTER" | "LOGIN",
  fullName?: string,
): Promise<void> {
  await telegramApi("sendMessage", {
    chat_id: chatId,
    text: formatOtpMessage(code, purpose, fullName),
    disable_web_page_preview: true,
  });
}
