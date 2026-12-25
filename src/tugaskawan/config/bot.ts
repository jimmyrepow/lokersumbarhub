import { site } from "@/tugaskawan/config/site";

export const DEFAULT_INSTAGRAM_URL = `https://www.instagram.com/${site.instagram}/`;
export const DEFAULT_WHATSAPP = site.whatsapp;

export function normalizeInstagramUrl(value?: string | null): string {
  const raw = String(value ?? "").trim();
  if (!raw) return DEFAULT_INSTAGRAM_URL;
  const withProtocol = /^https?:\/\//i.test(raw) ? raw : `https://www.instagram.com/${raw.replace(/^@/, "").replace(/^instagram\.com\//i, "")}/`;
  try {
    const url = new URL(withProtocol);
    if (!/instagram\.com$/i.test(url.hostname) && !/\.instagram\.com$/i.test(url.hostname)) {
      return DEFAULT_INSTAGRAM_URL;
    }
    url.protocol = "https:";
    if (!url.pathname.endsWith("/")) url.pathname += "/";
    return url.toString();
  } catch {
    return DEFAULT_INSTAGRAM_URL;
  }
}

export function instagramHandleFromUrl(url?: string | null): string {
  try {
    const parsed = new URL(normalizeInstagramUrl(url));
    const part = parsed.pathname.split("/").filter(Boolean)[0];
    return part ? `@${part}` : site.instagramHandle;
  } catch {
    return site.instagramHandle;
  }
}

export function normalizeWhatsapp(value?: string | null): string {
  const digits = String(value ?? "").replace(/[^\d]/g, "");
  if (!digits) return DEFAULT_WHATSAPP;
  if (digits.startsWith("62")) return `0${digits.slice(2)}`;
  if (digits.startsWith("0")) return digits;
  return `0${digits}`;
}

export function whatsappLink(value?: string | null): string {
  const digits = normalizeWhatsapp(value).replace(/[^\d]/g, "");
  const wa = digits.startsWith("0") ? `62${digits.slice(1)}` : digits;
  return `https://wa.me/${wa}`;
}

export const DEFAULT_BOT_PROMO = [
  `📚 ${site.name.toUpperCase()} BY ${site.parentBrand} — Bantuan Akademik & Layanan Digital 📍 Padang & Sumatera Barat`,
  "",
  `Butuh pendampingan makalah, PPT, olah data, atau desain? ${site.name} siap bantu lewat konsultasi, penyuntingan, dan bantuan teknis yang rapi, jelas, dan tepat waktu ✨`,
  "",
  "📌 Layanan Pendampingan:",
  "• Konsultasi & penyuntingan makalah, skripsi, jurnal, esai, KTI, laporan",
  "• Desain & penyempurnaan PPT, modul ajar, resume",
  "• Olah data SPSS/Excel & visualisasi hasil",
  "• Desain grafis, ketik/tulis, dan layanan digital",
  "• Bantuan teknis website & multimedia",
  "",
  `✅ Kenapa ${site.name}:`,
  "• Pendampingan & konsultasi, menjaga integritas akademik",
  "• Respons cepat, komunikasi jelas",
  "• Hasil rapi, revisi ramah, privasi terjaga",
  "• Melayani Padang & seluruh Sumatera Barat",
  "",
  "📞 Konsultasi:",
  `WhatsApp : ${whatsappLink(DEFAULT_WHATSAPP).replace("https://", "")}`,
  `Instagram : ${site.instagramHandle} (${DEFAULT_INSTAGRAM_URL})`,
  `Website : ${site.siteUrl}/tugaskawan`,
  "",
  "🕖 OPEN : 07.00 - 23.00 WIB",
].join("\n");

export type BotStatus = {
  tokenConfigured: boolean;
  adminChatCount: number;
  siteUrl: string;
};

export function getBotStatus(): BotStatus {
  const token = process.env.TELEGRAM_BOT_TOKEN || "";
  return {
    tokenConfigured: token.length > 10,
    adminChatCount: 0,
    siteUrl: process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000",
  };
}
