import { getSiteUrl } from "@/lib/seo";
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
    siteUrl: getSiteUrl(),
  };
}
