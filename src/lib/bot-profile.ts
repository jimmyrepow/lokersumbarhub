import { hasStalePromoChannels, isStalePromoForProfile } from "@/tugaskawan/config/bot";
import { withDbRetry } from "./db-retry";
import { prisma } from "./prisma";
import type { Database } from "./types";

export type BotProfile = {
  profile: string;
  brand: string;
  shortBrand: string;
  path: string;
  siteUrl: string;
  instagramUrl: string;
  whatsapp: string;
  promoMessage: string;
  promoEnabled: boolean;
  promoCtaUrl: string | null;
  promoInstagramUrl: string;
  promoWhatsapp: string;
  updatedAt: string;
};

let cachedBotProfile: BotProfile | null = null;
let lastBotSync = 0;

function safeHttpUrl(value: unknown): string | null {
  const raw = String(value ?? "").trim();
  if (!/^https?:\/\//i.test(raw)) return null;
  try {
    const url = new URL(raw);
    if (["localhost", "127.0.0.1", "0.0.0.0", "::1"].includes(url.hostname)) return null;
    return url.toString();
  } catch {
    return null;
  }
}

function instagramUrl(value: unknown, fallback: string): string {
  const raw = String(value ?? "").trim();
  const match = raw.match(/^(?:https?:\/\/)?(?:www\.)?instagram\.com\/([A-Za-z0-9._]{1,30})\/?$/i);
  const handle = match ? match[1] : raw.replace(/^@/, "");
  if (!/^[A-Za-z0-9._]{1,30}$/.test(handle)) return fallback;
  return `https://www.instagram.com/${handle}/`;
}

function whatsappDigits(value: unknown, fallback: string): string {
  let digits = String(value ?? "").replace(/\D/g, "");
  if (digits.startsWith("0")) digits = `62${digits.slice(1)}`;
  else if (digits.startsWith("8")) digits = `62${digits}`;
  return /^\d{8,15}$/.test(digits) ? digits : fallback;
}

export async function getActiveBotProfile(): Promise<BotProfile | null> {
  try {
    const rows = await withDbRetry(() => prisma.botSetting.findMany({
      where: { key: { in: ["BOT_PROFILE", "TUGASKAWAN_INSTAGRAM", "TUGASKAWAN_WHATSAPP"] } },
      select: { key: true, value: true },
    }));
    const settings = Object.fromEntries(rows.map((row) => [row.key, String(row.value ?? "").trim()]));
    const profile = String(settings.BOT_PROFILE || "").toLowerCase();
    if (!/^[a-z0-9_-]{1,50}$/.test(profile)) return null;

    const row = await withDbRetry(() => prisma.botProfileConfig.findUnique({ where: { profile } }));
    if (!row || !row.brand?.trim() || !row.shortBrand?.trim() || !row.promo?.trim()) return null;
    if (!/^\/[A-Za-z0-9/_-]*$/.test(String(row.path || ""))) return null;

    const storedPromo = await withDbRetry(() => prisma.botPromo.findUnique({ where: { id: "default" } }));
    const promo = isStalePromoForProfile(storedPromo?.message, profile) || hasStalePromoChannels(storedPromo, profile)
      ? null
      : storedPromo;
    const siteUrl = "https://www.lokersumbarhub.web.id";
    const baseInstagram = instagramUrl(row.instagram, "https://www.instagram.com/tugaskawan.id/");
    const baseWhatsapp = whatsappDigits(row.whatsapp, "6283186076296");
    const instagramValue = profile === "tugaskawan" && settings.TUGASKAWAN_INSTAGRAM
      ? settings.TUGASKAWAN_INSTAGRAM
      : row.instagram;
    const whatsappValue = profile === "tugaskawan" && settings.TUGASKAWAN_WHATSAPP
      ? settings.TUGASKAWAN_WHATSAPP
      : row.whatsapp;

    const result: BotProfile = {
      profile,
      brand: row.brand.trim(),
      shortBrand: row.shortBrand.trim(),
      path: row.path,
      siteUrl,
      instagramUrl: instagramUrl(instagramValue, baseInstagram),
      whatsapp: whatsappDigits(whatsappValue, baseWhatsapp),
      promoMessage: promo?.message?.trim() || row.promo.trim().replace(
        /(Website\s*:\s*)\/[A-Za-z0-9/_-]*/i,
        `$1${siteUrl}${row.path}`,
      ),
      promoEnabled: promo?.enabled !== false,
      promoCtaUrl: safeHttpUrl(promo?.ctaUrl),
      promoInstagramUrl: instagramUrl(promo?.instagramUrl, instagramUrl(instagramValue, baseInstagram)),
      promoWhatsapp: whatsappDigits(promo?.whatsapp, whatsappDigits(whatsappValue, baseWhatsapp)),
      updatedAt: new Date().toISOString(),
    };
    cachedBotProfile = result;
    lastBotSync = Date.now();
    return result;
  } catch {
    return cachedBotProfile;
  }
}

export function getCachedBotProfile(): BotProfile | null {
  return cachedBotProfile;
}

const DEFAULT_HERO_HEADLINE = "Temukan Pekerjaan Impianmu di Sumatera Barat";
const DEFAULT_HERO_SUBTEXT =
  "Jelajahi berbagai peluang kerja dari perusahaan terpercaya di seluruh Sumatera Barat. Mulai perjalanan kariermu bersama LokerSumbarHub.";

// Pesan promo bot berbentuk broadcast (emoji, huruf kapital, kata "BY SUMBARHUB").
// Jangan pernah dipakai sebagai headline/subteks hero situs.
function isPromoLikeText(value: string) {
  return value.length > 100 || /[\u2600-\u27BF\u{1F000}-\u{1FAFF}]/u.test(value) || /\bBY\s+SUMBARHUB\b/i.test(value);
}

export function applyBotProfileToDb(db: Database, bot: BotProfile | null): void {
  if (!bot) return;
  const currentHeadline = String(db.settings.heroHeadline ?? "").trim();
  const currentSubtext = String(db.settings.heroSubtext ?? "").trim();
  db.settings = {
    ...db.settings,
    siteName: bot.shortBrand,
    heroHeadline: !currentHeadline || isPromoLikeText(currentHeadline) ? DEFAULT_HERO_HEADLINE : currentHeadline,
    heroSubtext: !currentSubtext || isPromoLikeText(currentSubtext) ? DEFAULT_HERO_SUBTEXT : currentSubtext,
    contactPhone: `+${bot.whatsapp}`,
    demoBanner: false,
    updatedAt: bot.updatedAt,
  };
}

export async function refreshBotProfileIntoCache(db: Database | null, force = false): Promise<BotProfile | null> {
  if (!db) return cachedBotProfile;
  if (!force && cachedBotProfile && Date.now() - lastBotSync < 30_000) {
    applyBotProfileToDb(db, cachedBotProfile);
    return cachedBotProfile;
  }
  const bot = await getActiveBotProfile();
  applyBotProfileToDb(db, bot);
  return bot;
}
