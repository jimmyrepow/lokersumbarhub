import { isLegacyTugasKawanPromoText, isLokerSumbarHubPromoText } from "@/tugaskawan/config/bot";

export function validateTestimonialInput(raw: Record<string, unknown>) {
  const clientName = String(raw.clientName ?? "").trim().slice(0, 100);
  const role = String(raw.role ?? "").trim().slice(0, 100) || null;
  const content = String(raw.content ?? "").trim().slice(0, 2000);
  const rating = Number(raw.rating ?? 5);
  const photoUrl = String(raw.photoUrl ?? "").trim().slice(0, 1000) || null;
  const published = raw.published !== false;

  if (clientName.length < 2) return { ok: false as const, error: "Nama klien minimal 2 karakter." };
  if (content.length < 10) return { ok: false as const, error: "Isi testimoni minimal 10 karakter." };
  if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
    return { ok: false as const, error: "Rating harus 1 sampai 5." };
  }
  if (photoUrl && !/^https?:\/\//i.test(photoUrl)) {
    return { ok: false as const, error: "URL foto tidak valid." };
  }

  return {
    ok: true as const,
    data: { clientName, role, content, rating, photoUrl, published },
  };
}

export function validateReviewInput(raw: Record<string, unknown>) {
  const clientName = String(raw.clientName ?? "").trim().slice(0, 100);
  const contact = String(raw.contact ?? "").trim().slice(0, 120);
  const channel = String(raw.channel ?? "whatsapp").trim().toLowerCase();
  const message = String(raw.message ?? "").trim().slice(0, 2000) || "Halo! Boleh minta review singkat untuk layanan kami?";

  if (clientName.length < 2) return { ok: false as const, error: "Nama klien minimal 2 karakter." };
  if (contact.length < 3) return { ok: false as const, error: "Kontak wajib diisi." };
  if (!["whatsapp", "instagram", "telegram", "email", "lainnya"].includes(channel)) {
    return { ok: false as const, error: "Kanal tidak valid." };
  }

  return { ok: true as const, data: { clientName, contact, channel, message } };
}

export function validatePortfolioInput(raw: Record<string, unknown>) {
  const title = String(raw.title ?? "").trim().slice(0, 120);
  const slug = String(raw.slug ?? "")
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9-]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 120) || title.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");
  const category = String(raw.category ?? "web").trim().toLowerCase();
  const description = String(raw.description ?? "").trim().slice(0, 2000);
  const image = String(raw.image ?? "").trim().slice(0, 1000) || null;
  const featured = raw.featured === true;
  const active = raw.active !== false;
  const points = Array.isArray(raw.points)
    ? raw.points.map((p) => String(p ?? "").trim().slice(0, 200)).filter(Boolean).slice(0, 12)
    : String(raw.points ?? "")
        .split("\n")
        .map((p) => p.trim().slice(0, 200))
        .filter(Boolean)
        .slice(0, 12);

  if (title.length < 3) return { ok: false as const, error: "Judul minimal 3 karakter." };
  if (!slug) return { ok: false as const, error: "Slug tidak valid." };
  if (!["akademik", "web", "data", "desain", "multimedia"].includes(category)) {
    return { ok: false as const, error: "Kategori tidak valid." };
  }
  if (description.length < 10) return { ok: false as const, error: "Deskripsi minimal 10 karakter." };
  if (image && !/^(\/|https?:\/\/)/i.test(image)) {
    return { ok: false as const, error: "URL gambar tidak valid." };
  }

  return { ok: true as const, data: { title, slug, category, description, image, featured, active, points } };
}

export function isTelegramSafeUrl(url: string): boolean {
  if (!/^https?:\/\//i.test(url)) return false;
  try {
    const host = new URL(url).hostname;
    return !["localhost", "127.0.0.1", "0.0.0.0", "::1"].includes(host);
  } catch {
    return false;
  }
}

function validateCtaUrl(ctaUrl: string) {
  if (!ctaUrl) return { ok: true as const, ctaUrl: null };
  if (!/^https?:\/\//i.test(ctaUrl)) {
    return { ok: false as const, error: "URL tombol harus diawali http:// atau https://." };
  }
  if (!isTelegramSafeUrl(ctaUrl)) {
    return { ok: false as const, error: "URL localhost tidak bisa dipakai tombol Telegram. Gunakan domain publik atau Instagram." };
  }
  return { ok: true as const, ctaUrl };
}

export function validateBotPromoInput(raw: Record<string, unknown>) {
  const message = String(raw.message ?? "").trim().slice(0, 3000);
  const ctaUrl = String(raw.ctaUrl ?? "").trim().slice(0, 500);
  const instagramUrlRaw = String(raw.instagramUrl ?? "").trim().slice(0, 500);
  const whatsappRaw = String(raw.whatsapp ?? "").trim().slice(0, 30);
  const enabled = raw.enabled !== false;
  const autoBroadcastEnabled = raw.autoBroadcastEnabled === true;
  const autoBroadcastTimeRaw = String(raw.autoBroadcastTime ?? "12:00").trim();
  const autoBroadcastTemplateIdRaw = String(raw.autoBroadcastTemplateId ?? "").trim();

  if (message.length < 10) return { ok: false as const, error: "Pesan promosi minimal 10 karakter." };
  if (isLokerSumbarHubPromoText(message) || isLegacyTugasKawanPromoText(message)) {
    return { ok: false as const, error: "Promosi TugasKawan tidak boleh memakai teks LokerSumbarHub, KawanNugas, atau joki." };
  }
  if (/lokersumbarhub|kawannugas\.id/i.test(`${ctaUrl} ${instagramUrlRaw}`)) {
    return { ok: false as const, error: "Tautan promosi harus mengarah ke kanal TugasKawan (@tugaskawan.id)." };
  }
  const urlCheck = validateCtaUrl(ctaUrl);
  if (!urlCheck.ok) return urlCheck;
  if (instagramUrlRaw && !isTelegramSafeUrl(instagramUrlRaw)) {
    return { ok: false as const, error: "URL Instagram harus publik (http/https, bukan localhost)." };
  }
  let whatsapp: string | null = null;
  if (whatsappRaw) {
    const digits = whatsappRaw.replace(/\D/g, "");
    if (digits.length < 9 || digits.length > 15) {
      return { ok: false as const, error: "Nomor WhatsApp harus 9-15 digit angka (contoh: 083186076296)." };
    }
    whatsapp = digits.startsWith("0")
      ? `62${digits.slice(1)}`
      : digits.startsWith("8")
        ? `62${digits}`
        : digits;
  }

  const m = /^([01]\d|2[0-3]):([0-5]\d)$/.exec(autoBroadcastTimeRaw);
  if (!m) return { ok: false as const, error: "Jam auto-broadcast tidak valid. Gunakan format HH:MM (WIB), contoh 12:00." };
  const autoBroadcastTime = `${m[1]}:${m[2]}`;
  const autoBroadcastTemplateId = autoBroadcastTemplateIdRaw ? autoBroadcastTemplateIdRaw.slice(0, 60) : null;

  return {
    ok: true as const,
    data: {
      message,
      ctaUrl: urlCheck.ctaUrl,
      instagramUrl: instagramUrlRaw || null,
      whatsapp,
      enabled,
      autoBroadcastEnabled,
      autoBroadcastTime,
      autoBroadcastTemplateId,
    },
  };
}

export function validateBotAdminUpdateInput(raw: Record<string, unknown>) {
  const id = String(raw.id ?? "").trim().slice(0, 60);
  if (!id) return { ok: false as const, error: "ID admin wajib diisi." };
  const hasChatId = raw.chatId !== undefined;
  const hasUsername = raw.username !== undefined;
  const chatIdRaw = String(raw.chatId ?? "").trim().replace(/^@/, "");
  const usernameRaw = String(raw.username ?? "").trim().replace(/^@/, "").toLowerCase();
  if (hasChatId && chatIdRaw && !/^\d{5,20}$/.test(chatIdRaw)) {
    return { ok: false as const, error: "Chat ID harus 5–20 digit angka." };
  }
  if (hasUsername && usernameRaw && !/^[a-z0-9_]{4,32}$/.test(usernameRaw)) {
    return { ok: false as const, error: "Username Telegram tidak valid." };
  }
  return {
    ok: true as const,
    data: {
      id,
      ...(hasChatId ? { chatId: chatIdRaw || null } : {}),
      ...(hasUsername ? { username: usernameRaw || null } : {}),
      ...(raw.label !== undefined ? { label: String(raw.label ?? "").trim().slice(0, 80) || null } : {}),
    },
  };
}

export function validateBotAdminInput(raw: Record<string, unknown>) {
  const chatId = String(raw.chatId ?? "").trim().replace(/^@/, "");
  const username = String(raw.username ?? "").trim().replace(/^@/, "").toLowerCase();
  const label = String(raw.label ?? "").trim().slice(0, 80) || null;
  const resolvedChatId = /^\d{5,20}$/.test(chatId) ? chatId : null;
  const resolvedUsername = /^[a-z0-9_]{4,32}$/.test(username) ? username : null;

  if (!resolvedChatId && !resolvedUsername && chatId) {
    return { ok: false as const, error: "Chat ID harus 5–20 digit angka." };
  }
  if (!resolvedChatId && !resolvedUsername) {
    return { ok: false as const, error: "Isi Chat ID atau username Telegram (contoh: @jimmyyran)." };
  }
  return {
    ok: true as const,
    data: { chatId: resolvedChatId, username: resolvedUsername, label },
  };
}

export function validateBotBroadcastInput(raw: Record<string, unknown>) {
  const title = String(raw.title ?? "").trim().slice(0, 80);
  const message = String(raw.message ?? "").trim().slice(0, 3000);
  const ctaUrl = String(raw.ctaUrl ?? "").trim().slice(0, 500);
  const scope = String(raw.scope ?? "all").trim().toLowerCase();
  const targetChatIdRaw = String(raw.targetChatId ?? "").trim().replace(/^@/, "");
  const targetChatId = /^-?\d{5,20}$/.test(targetChatIdRaw) ? targetChatIdRaw : null;
  const targetThreadIdRaw = raw.targetThreadId;
  const targetThreadId = targetThreadIdRaw === null || targetThreadIdRaw === undefined || targetThreadIdRaw === ""
    ? null
    : Number(targetThreadIdRaw);
  const enabled = raw.enabled !== false;

  if (title.length < 2) return { ok: false as const, error: "Judul broadcast minimal 2 karakter." };
  if (message.length < 10) return { ok: false as const, error: "Pesan broadcast minimal 10 karakter." };
  if (!["all", "private", "groups", "topics", "chat", "topic"].includes(scope)) {
    return { ok: false as const, error: "Target broadcast tidak valid." };
  }
  if ((scope === "chat" || scope === "topic") && !targetChatId) {
    return { ok: false as const, error: "Target chat/group wajib diisi untuk scope ini." };
  }
  if (scope === "topic" && (!Number.isInteger(targetThreadId) || (targetThreadId ?? 0) <= 0)) {
    return { ok: false as const, error: "Topic ID wajib berupa angka positif." };
  }
  const urlCheck = validateCtaUrl(ctaUrl);
  if (!urlCheck.ok) return urlCheck;

  return {
    ok: true as const,
    data: {
      title,
      message,
      ctaUrl: urlCheck.ctaUrl,
      scope,
      targetChatId: scope === "chat" || scope === "topic" ? targetChatId : null,
      targetThreadId: scope === "topic" ? targetThreadId : null,
      enabled,
    },
  };
}
