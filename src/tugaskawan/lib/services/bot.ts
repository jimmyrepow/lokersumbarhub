import { prisma } from "@/lib/prisma";
import {
  getBotStatus,
  hasStalePromoChannels,
  instagramHandleFromUrl,
  isStalePromoForProfile,
  normalizeInstagramUrl,
  whatsappLink,
} from "@/tugaskawan/config/bot";
import { getAdminChatIds } from "@/tugaskawan/lib/auth/telegram-admins";
import { sendTelegramMessage, sendTelegramToAdmins } from "@/tugaskawan/lib/services/telegram";
import { isTelegramSafeUrl } from "@/tugaskawan/lib/validation/admin";

function profileInstagramUrl(value: string): string {
  const raw = value.trim();
  const candidate = /^https?:\/\//i.test(raw)
    ? raw
    : `https://www.instagram.com/${raw.replace(/^@/, "").replace(/^instagram\.com\//i, "")}/`;
  const url = new URL(candidate);
  const segments = url.pathname.split("/").filter(Boolean);
  if (
    (!/^(?:www\.)?instagram\.com$/i.test(url.hostname) && !/\.instagram\.com$/i.test(url.hostname)) ||
    segments.length !== 1 ||
    !/^[A-Za-z0-9._]{1,30}$/.test(segments[0])
  ) {
    throw new Error("Instagram BotProfileConfig tidak valid.");
  }
  return `https://www.instagram.com/${segments[0]}/`;
}

function profileWhatsapp(value: string): string {
  let digits = value.replace(/\D/g, "");
  if (digits.startsWith("0")) digits = `62${digits.slice(1)}`;
  else if (digits.startsWith("8")) digits = `62${digits}`;
  if (!/^\d{8,15}$/.test(digits)) {
    throw new Error("WhatsApp BotProfileConfig tidak valid.");
  }
  return digits;
}

async function getActiveProfileName(): Promise<string> {
  const setting = await prisma.botSetting.findUnique({
    where: { key: "BOT_PROFILE" },
    select: { value: true },
  });
  const profileName = setting?.value.trim().toLowerCase();
  if (!profileName || !/^[a-z0-9_-]{1,50}$/.test(profileName)) {
    throw new Error("BotSetting.BOT_PROFILE kosong atau tidak valid.");
  }
  return profileName;
}

function isStalePromoRow(
  promo: { message: string; instagramUrl?: string | null; ctaUrl?: string | null } | null,
  profileName: string,
): boolean {
  return isStalePromoForProfile(promo?.message, profileName) || hasStalePromoChannels(promo, profileName);
}

async function getActiveProfileDefaults(profileName?: string) {
  const name = profileName || (await getActiveProfileName());

  const profile = await prisma.botProfileConfig.findUnique({ where: { profile: name } });
  if (!profile) throw new Error(`BotProfileConfig untuk profil "${name}" tidak ditemukan.`);

  const settings = name === "tugaskawan"
    ? await prisma.botSetting.findMany({
        where: { key: { in: ["TUGASKAWAN_INSTAGRAM", "TUGASKAWAN_WHATSAPP"] } },
        select: { key: true, value: true },
      })
    : [];
  const settingMap = new Map(settings.map((item) => [item.key, item.value.trim()]));
  const instagram = name === "tugaskawan"
    ? settingMap.get("TUGASKAWAN_INSTAGRAM") || profile.instagram
    : profile.instagram;
  const whatsapp = name === "tugaskawan"
    ? settingMap.get("TUGASKAWAN_WHATSAPP") || profile.whatsapp
    : profile.whatsapp;
  if (!profile.brand.trim() || !profile.shortBrand.trim() || !profile.promo.trim() || profile.promo.length > 3000) {
    throw new Error(`BotProfileConfig "${name}" belum memiliki brand atau promo yang valid.`);
  }
  if (!/^\/[A-Za-z0-9/_-]*$/.test(profile.path)) {
    throw new Error(`BotProfileConfig "${name}" memiliki path website yang tidak valid.`);
  }
  const siteUrl = getBotStatus().siteUrl.replace(/\/+$/, "");
  const message = profile.promo.replace(
    /(Website\s*:\s*)\/[A-Za-z0-9/_-]*/i,
    `$1${siteUrl}${profile.path}`,
  );

  return {
    message,
    instagramUrl: profileInstagramUrl(instagram),
    whatsapp: profileWhatsapp(whatsapp),
  };
}

function promoWithAbsoluteWebsiteUrl<T extends { message: string }>(promo: T): T {
  const siteUrl = getBotStatus().siteUrl.replace(/\/+$/, "");
  return {
    ...promo,
    message: promo.message.replace(
      /(Website\s*:\s*)\/([A-Za-z0-9/_-]*)/i,
      (_, label: string, path: string) => `${label}${siteUrl}/${path.replace(/^\/+/, "")}`,
    ),
  };
}

export async function getOrCreatePromo() {
  const [existing, profileName] = await Promise.all([
    prisma.botPromo.findUnique({ where: { id: "default" } }),
    getActiveProfileName().catch(() => "tugaskawan"),
  ]);
  if (existing && !isStalePromoRow(existing, profileName)) {
    return promoWithAbsoluteWebsiteUrl(existing);
  }
  const defaults = await getActiveProfileDefaults(profileName);
  const data = {
    message: defaults.message,
    ctaUrl: defaults.instagramUrl,
    instagramUrl: defaults.instagramUrl,
    whatsapp: defaults.whatsapp,
  };
  const promo = existing
    ? await prisma.botPromo.update({ where: { id: "default" }, data })
    : await prisma.botPromo.create({ data: { id: "default", ...data, enabled: true } });
  return promoWithAbsoluteWebsiteUrl(promo);
}

type PromoChannels = {
  ctaUrl?: string | null;
  instagramUrl?: string | null;
  whatsapp?: string | null;
};

export function getPromoButtonUrl(promo: PromoChannels): string {
  const wa = promo.whatsapp ? whatsappLink(promo.whatsapp) : null;
  if (wa) return wa;
  if (promo.ctaUrl && isTelegramSafeUrl(promo.ctaUrl)) return promo.ctaUrl;
  return promo.instagramUrl ? normalizeInstagramUrl(promo.instagramUrl) : "";
}

export function buildPromoKeyboard(promo: PromoChannels) {
  const rows: { text: string; url: string }[][] = [];
  const wa = promo.whatsapp ? whatsappLink(promo.whatsapp) : null;
  const instagramUrl = promo.instagramUrl ? normalizeInstagramUrl(promo.instagramUrl) : null;
  if (wa) rows.push([{ text: "💬 Chat WhatsApp Admin", url: wa }]);
  if (instagramUrl) rows.push([{ text: `📍 Instagram ${instagramHandleFromUrl(instagramUrl)}`, url: instagramUrl }]);
  const ctaUrl = promo.ctaUrl && isTelegramSafeUrl(promo.ctaUrl) ? promo.ctaUrl : null;
  if (ctaUrl && ctaUrl !== wa && ctaUrl !== instagramUrl) {
    rows.push([{ text: "🔗 Info Lengkap", url: ctaUrl }]);
  }
  return { inline_keyboard: rows };
}

export async function getBotSettings() {
  const [promo, broadcasts, subscribers, subscriberCount, topicCount, groupCount, admins, effectiveAdmins] =
    await Promise.all([
      getOrCreatePromo(),
      prisma.botBroadcast.findMany({ orderBy: { updatedAt: "desc" }, take: 30 }),
      prisma.botSubscriber.findMany({ orderBy: { lastSeenAt: "desc" }, take: 30 }),
      prisma.botSubscriber.count(),
      prisma.botSubscriber.count({ where: { isTopic: true } }),
      prisma.botSubscriber.count({ where: { isTopic: false, type: { in: ["group", "supergroup"] } } }),
      prisma.botAdmin.findMany({ orderBy: { createdAt: "asc" } }),
      getAdminChatIds(),
    ]);
  return {
    promo,
    broadcasts,
    subscribers,
    subscriberCount,
    topicCount,
    groupCount,
    admins,
    effectiveAdmins,
    status: { ...getBotStatus(), adminChatCount: effectiveAdmins.length },
  };
}

export async function resolveTelegramChatByUsername(username: string): Promise<string | null> {
  const token = process.env.TELEGRAM_BOT_TOKEN;
  if (!token) return null;
  const handle = username.trim().replace(/^@/, "");
  if (!/^[a-zA-Z0-9_]{4,32}$/.test(handle)) return null;
  try {
    const response = await fetch(`https://api.telegram.org/bot${token}/getChat`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ chat_id: `@${handle}` }),
      cache: "no-store",
    });
    const data = (await response.json().catch(() => ({}))) as { ok?: boolean; result?: { id?: number | string } };
    return data.ok && data.result?.id ? String(data.result.id) : null;
  } catch {
    return null;
  }
}

export async function addBotAdmin(input: {
  chatId?: string | null;
  username?: string | null;
  label?: string | null;
}) {
  const chatId = input.chatId?.trim() || null;
  const username = input.username?.trim().replace(/^@/, "").toLowerCase() || null;
  const label = input.label?.trim().slice(0, 80) || null;
  const resolvedChatId = chatId || (username ? await resolveTelegramChatByUsername(username) : null);

  if (resolvedChatId) {
    const existing = await prisma.botAdmin.findFirst({
      where: { OR: [{ chatId: resolvedChatId }, ...(username ? [{ username }] : [])] },
    });
    if (existing) {
      return prisma.botAdmin.update({
        where: { id: existing.id },
        data: { chatId: resolvedChatId, username: username || existing.username, label: label || existing.label },
      });
    }
    return prisma.botAdmin.create({ data: { chatId: resolvedChatId, username, label } });
  }

  if (!username) throw new Error("Chat ID atau username wajib diisi.");
  const existing = await prisma.botAdmin.findUnique({ where: { username } });
  if (existing) {
    return prisma.botAdmin.update({ where: { id: existing.id }, data: { label: label || existing.label } });
  }
  return prisma.botAdmin.create({ data: { username, label } });
}

export async function updateBotAdmin(input: {
  id: string;
  chatId?: string | null;
  username?: string | null;
  label?: string | null;
}) {
  const existing = await prisma.botAdmin.findUnique({ where: { id: input.id } });
  if (!existing) throw new Error("Admin tidak ditemukan.");
  const chatId = input.chatId === undefined ? existing.chatId : input.chatId?.trim() || null;
  const username = input.username === undefined
    ? existing.username
    : input.username?.trim().replace(/^@/, "").toLowerCase() || null;
  const label = input.label === undefined ? existing.label : input.label?.trim().slice(0, 80) || null;
  if (chatId && !/^\d{5,20}$/.test(chatId)) throw new Error("Chat ID harus 5–20 digit angka.");
  if (username && !/^[a-z0-9_]{4,32}$/.test(username)) throw new Error("Username Telegram tidak valid.");
  if (!chatId && !username) throw new Error("Isi Chat ID atau username Telegram.");

  if (chatId && chatId !== existing.chatId) {
    const conflict = await prisma.botAdmin.findFirst({ where: { chatId, id: { not: existing.id } } });
    if (conflict) throw new Error("Chat ID sudah dipakai admin lain.");
  }
  if (username && username !== existing.username) {
    const conflict = await prisma.botAdmin.findFirst({ where: { username, id: { not: existing.id } } });
    if (conflict) throw new Error("Username sudah dipakai admin lain.");
  }
  return prisma.botAdmin.update({
    where: { id: existing.id },
    data: { chatId, username, label },
  });
}

export async function removeBotAdmin(identifier: string) {
  const clean = identifier.trim().replace(/^@/, "");
  const existing = await prisma.botAdmin.findFirst({
    where: {
      OR: [
        { id: clean },
        ...(/^\d{5,20}$/.test(clean) ? [{ chatId: clean }] : []),
        ...(/^[a-z0-9_]{4,32}$/i.test(clean) ? [{ username: clean.toLowerCase() }] : []),
      ],
    },
  });
  if (!existing) throw new Error("Admin tidak ditemukan.");
  return prisma.botAdmin.delete({ where: { id: existing.id } });
}

export async function sendPromoToChat(
  chatId: string,
  promoMessage = "",
  ctaUrl?: string | null,
  messageThreadId?: number | null,
) {
  const promo = await getOrCreatePromo();
  const profileName = await getActiveProfileName().catch(() => "tugaskawan");
  const safeMessage = promoMessage && !isStalePromoForProfile(promoMessage, profileName)
    ? promoMessage
    : promo.message;
  const safeCtaUrl = ctaUrl === undefined || hasStalePromoChannels({ ctaUrl }, profileName)
    ? promo.ctaUrl
    : ctaUrl;
  return sendTelegramMessage(safeMessage, chatId, {
    ...(messageThreadId && messageThreadId > 0 ? { message_thread_id: messageThreadId } : {}),
    reply_markup: buildPromoKeyboard({
      ctaUrl: safeCtaUrl,
      instagramUrl: promo.instagramUrl,
      whatsapp: promo.whatsapp,
    }),
  });
}

type BroadcastTarget = {
  chatId: string;
  messageThreadId: number | null;
};

export async function getBroadcastTargets(
  scope: string = "all",
  targetChatId: string | null = null,
  targetThreadId: number | null = null,
): Promise<BroadcastTarget[]> {
  // Target manual tetap bisa dipakai walau belum tercatat di BotSubscriber.
  if (scope === "chat" && targetChatId) {
    const id = targetChatId.trim();
    if (!/^-?\d{5,20}$/.test(id)) return [];
    return [{ chatId: id, messageThreadId: null }];
  }
  if (scope === "topic" && targetChatId && targetThreadId) {
    const id = targetChatId.trim();
    const thread = Number(targetThreadId);
    if (!/^-?\d{5,20}$/.test(id) || !Number.isInteger(thread) || thread <= 0) return [];
    return [{ chatId: id, messageThreadId: thread }];
  }

  const where =
    scope === "private"
      ? { type: "private" }
        : scope === "groups"
          ? { type: { in: ["group", "supergroup"] } }
        : scope === "topics"
          ? { isTopic: true }
          : scope === "chat" && targetChatId
            ? { chatId: targetChatId, isTopic: false }
            : scope === "topic" && targetChatId && targetThreadId
              ? { chatId: targetChatId, messageThreadId: targetThreadId, isTopic: true }
              : {};

  const rows = await prisma.botSubscriber.findMany({
    where,
    select: { chatId: true, messageThreadId: true, isTopic: true, type: true },
  });
  const seen = new Set<string>();
  const out: BroadcastTarget[] = [];
  for (const row of rows) {
    const messageThreadId = row.isTopic ? row.messageThreadId : null;
    // Topik harus punya threadId dan chat grup.
    if (messageThreadId && !row.chatId.startsWith("-")) continue;
    if (row.isTopic && (!messageThreadId || messageThreadId <= 0)) continue;
    const key = `${row.chatId}:${messageThreadId ?? 0}`;
    if (seen.has(key)) continue;
    seen.add(key);
    out.push({ chatId: row.chatId, messageThreadId });
  }

  // Untuk scope "all"/"groups": pastikan base chat grup (General) ikut,
  // karena bot tidak bisa listing topik otomatis; General = kirim tanpa message_thread_id.
  if (scope === "all" || scope === "groups") {
    const groupChatIds = new Set<string>();
    for (const r of rows) {
      if (r.type === "group" || r.type === "supergroup" || String(r.chatId).startsWith("-")) {
        groupChatIds.add(String(r.chatId));
      }
    }
    for (const chatId of groupChatIds) {
      const key = `${chatId}:0`;
      if (seen.has(key)) continue;
      seen.add(key);
      out.push({ chatId, messageThreadId: null });
    }
  }
  return out;
}

export async function broadcastPromo(broadcastId?: string): Promise<{
  sent: number;
  failed: number;
  total: number;
  title: string;
}> {
  const promo = await getOrCreatePromo();
  const profileName = await getActiveProfileName().catch(() => "tugaskawan");
  let title = "Promosi /start";
  let message = promo.message;
  let ctaUrl = promo.ctaUrl;
  let scope = "all";
  let targetChatId: string | null = null;
  let targetThreadId: number | null = null;

  if (broadcastId) {
    const template = await prisma.botBroadcast.findUnique({ where: { id: broadcastId } });
    if (!template) throw new Error("Template broadcast tidak ditemukan.");
    title = template.title;
    message = isStalePromoForProfile(template.message, profileName) ? promo.message : template.message;
    ctaUrl = hasStalePromoChannels({ ctaUrl: template.ctaUrl }, profileName) ? promo.ctaUrl : template.ctaUrl;
    scope = template.scope;
    targetChatId = template.targetChatId;
    targetThreadId = template.targetThreadId;
  }

  const targets = await getBroadcastTargets(scope, targetChatId, targetThreadId);
  let sent = 0;
  let failed = 0;
  for (const target of targets) {
    const result = await sendTelegramMessage(message, target.chatId, {
      ...(target.messageThreadId ? { message_thread_id: target.messageThreadId } : {}),
      reply_markup: buildPromoKeyboard({
        ctaUrl,
        instagramUrl: promo.instagramUrl,
        whatsapp: promo.whatsapp,
      }),
    });
    if (result.ok) sent++;
    else failed++;
    await new Promise((resolve) => setTimeout(resolve, 60));
  }

  if (broadcastId) {
    await prisma.botBroadcast.update({
      where: { id: broadcastId },
      data: { sentCount: { increment: sent }, lastSentAt: new Date() },
    });
  }
  return { sent, failed, total: targets.length, title };
}

export async function syncAppsScriptSchedule(): Promise<{
  ok: boolean;
  moved?: boolean;
  error?: string;
}> {
  const webhookUrl = process.env.BOT_WEBHOOK_URL || process.env.WEBAPP_URL || "";
  const secret = process.env.WEBHOOK_SECRET || "";
  if (!/^https:\/\//i.test(webhookUrl)) {
    return { ok: false, error: "not_configured" };
  }
  try {
    const url = new URL(webhookUrl);
    if (secret) url.searchParams.set("secret", secret);
    const response = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "sync_schedule" }),
      cache: "no-store",
      signal: AbortSignal.timeout(8000),
    });
    const data = (await response.json().catch(() => ({}))) as {
      ok?: boolean;
      moved?: boolean;
      error?: string;
    };
    return {
      ok: response.ok && data.ok === true,
      moved: data.moved,
      error: data.error,
    };
  } catch (error) {
    return { ok: false, error: error instanceof Error ? error.message : "sync_failed" };
  }
}

export async function notifyAdminBot(message: string, messageThreadId?: number | null) {
  const chatIds = await getAdminChatIds();
  await Promise.all(
    chatIds.map((chatId) =>
      sendTelegramMessage(message, chatId, {
        ...(messageThreadId && messageThreadId > 0 ? { message_thread_id: messageThreadId } : {}),
      }).catch(() => undefined),
    ),
  );
}

export { sendTelegramToAdmins };
