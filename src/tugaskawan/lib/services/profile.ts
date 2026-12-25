import { prisma } from "@/lib/prisma";
import { site as baseSite, type SiteConfig } from "@/tugaskawan/config/site";

const TUGASKAWAN_PROFILE = "tugaskawan";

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
    const row = await prisma.botProfileConfig.findUnique({
      where: { profile: TUGASKAWAN_PROFILE },
      select: { instagram: true, whatsapp: true },
    });
    return buildSiteProfile(row);
  } catch {
    // Database belum siap / tabel belum dimigrasi: pakai nilai default tanpa error.
    return baseSite;
  }
}
