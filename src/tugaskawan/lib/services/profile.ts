import { prisma } from "@/lib/prisma";
import { site as baseSite, type SiteConfig } from "@/tugaskawan/config/site";

const TUGASKAWAN_PROFILE = "tugaskawan";
const INSTAGRAM_SETTING_KEY = "TUGASKAWAN_INSTAGRAM";
const WHATSAPP_SETTING_KEY = "TUGASKAWAN_WHATSAPP";

type ProfileRow = {
  instagram?: string | null;
  whatsapp?: string | null;
};

export function normalizeInstagramHandle(value?: string | null, fallback = baseSite.instagram): string {
  const clean = String(value ?? "")
    .trim()
    .replace(/^@/, "")
    .replace(/^https?:\/\/(www\.)?instagram\.com\//i, "")
    .replace(/\/+$/, "");
  return clean || fallback;
}

export function normalizeWhatsappNumber(value?: string | null, fallback = baseSite.whatsapp): string {
  let digits = String(value ?? "").replace(/\D/g, "");
  if (digits.startsWith("0")) digits = `62${digits.slice(1)}`;
  return digits || fallback;
}

export function buildSiteProfile(row?: ProfileRow | null): SiteConfig {
  if (!row) return baseSite;
  const instagram = normalizeInstagramHandle(row.instagram);
  const whatsapp = normalizeWhatsappNumber(row.whatsapp);
  return {
    ...baseSite,
    instagram,
    instagramHandle: `@${instagram}`,
    whatsapp,
  };
}

export async function getSiteProfile(): Promise<SiteConfig> {
  try {
    const [settings, row] = await Promise.all([
      prisma.botSetting.findMany({
        where: { key: { in: [INSTAGRAM_SETTING_KEY, WHATSAPP_SETTING_KEY] } },
        select: { key: true, value: true },
      }),
      prisma.botProfileConfig
        .findUnique({
          where: { profile: TUGASKAWAN_PROFILE },
          select: { instagram: true, whatsapp: true },
        })
        .catch(() => null),
    ]);
    const map = new Map(settings.map((item) => [item.key, item.value]));
    return buildSiteProfile({
      instagram: map.get(INSTAGRAM_SETTING_KEY) || row?.instagram || null,
      whatsapp: map.get(WHATSAPP_SETTING_KEY) || row?.whatsapp || null,
    });
  } catch {
    // Database belum siap / tabel belum dimigrasi: pakai nilai default tanpa error.
    return baseSite;
  }
}
