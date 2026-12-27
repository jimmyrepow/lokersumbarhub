const fs = require("node:fs");
const path = require("node:path");

function loadEnvFile(filePath) {
  if (!fs.existsSync(filePath)) return;
  for (const line of fs.readFileSync(filePath, "utf8").split(/\r?\n/)) {
    const m = line.match(/^\s*([A-Za-z_][A-Za-z0-9_]*)\s*=\s*(.*)\s*$/);
    if (!m || process.env[m[1]] !== undefined) continue;
    let value = m[2].trim();
    if ((value.startsWith('"') && value.endsWith('"')) ||
        (value.startsWith("'") && value.endsWith("'"))) {
      value = value.slice(1, -1);
    }
    process.env[m[1]] = value;
  }
}

loadEnvFile(path.join(__dirname, "..", ".env"));
loadEnvFile(path.join(__dirname, ".env"));

const { randomBytes } = require("node:crypto");
const { createClient } = require("@supabase/supabase-js");

const TOKEN = process.env.TELEGRAM_BOT_TOKEN;
const SUPABASE_URL = process.env.SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL;
const SERVICE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.SUPABASE_SECRET_KEY;
const SITE_URL = (process.env.BOT_SITE_URL || process.env.SITE_URL || process.env.NEXT_PUBLIC_SITE_URL || "").replace(/\/+$/, "");
// Admin utama di DB (BotAdmin). ENV hanya fallback darurat bila DB kosong/error.
const ENV_ADMIN_IDS = (process.env.ADMIN_CHAT_IDS || process.env.TELEGRAM_CHAT_ID || "")
  .split(",")
  .map((id) => id.trim())
  .filter((id) => /^\d{5,20}$/.test(id));
const BUCKET = "uploads";
let ACTIVE_PROFILE = "";
let PROFILE_BRAND = "";
let PROFILE_SHORT_BRAND = "";
let PROFILE_PATH = "";
let DEFAULT_INSTAGRAM_URL = "";
let DEFAULT_WHATSAPP = "";
let DEFAULT_PROMO = "";

const PUBLIC_SITE_URL = /^https:\/\//i.test(SITE_URL) && isTelegramSafeUrl(SITE_URL)
  ? SITE_URL
  : "";

const missingConfig = [
  !TOKEN && "TELEGRAM_BOT_TOKEN",
  !SUPABASE_URL && "SUPABASE_URL atau NEXT_PUBLIC_SUPABASE_URL",
  !SERVICE_KEY && "SUPABASE_SERVICE_ROLE_KEY atau SUPABASE_SECRET_KEY",
].filter(Boolean);

if (missingConfig.length) {
  console.error(`Konfigurasi bot belum lengkap di .env: ${missingConfig.join(", ")}`);
  process.exit(1);
}

if (!PUBLIC_SITE_URL) {
  console.warn("SITE_URL bukan origin HTTPS publik; tautan website Telegram dinonaktifkan. Set BOT_SITE_URL atau SITE_URL di .env untuk mengaktifkannya.");
}

const supabase = createClient(SUPABASE_URL, SERVICE_KEY, {
  auth: { persistSession: false, autoRefreshToken: false },
});

function profileInstagramUrl(value) {
  const raw = String(value ?? "").trim();
  const match = raw.match(/^(?:https?:\/\/)?(?:www\.)?instagram\.com\/([A-Za-z0-9._]{1,30})\/?$/i);
  const handle = match ? match[1] : raw.replace(/^@/, "");
  if (!/^[A-Za-z0-9._]{1,30}$/.test(handle)) {
    throw new Error("Instagram BotProfileConfig tidak valid.");
  }
  return `https://www.instagram.com/${handle}/`;
}

function profileWhatsapp(value) {
  let digits = String(value ?? "").replace(/\D/g, "");
  if (digits.startsWith("0")) digits = `62${digits.slice(1)}`;
  else if (digits.startsWith("8")) digits = `62${digits}`;
  if (!/^\d{8,15}$/.test(digits)) {
    throw new Error("WhatsApp BotProfileConfig tidak valid.");
  }
  return digits;
}

async function loadBotProfileConfig() {
  const { data: settingsRows, error: settingsError } = await supabase
    .from("BotSetting")
    .select("key,value")
    .in("key", ["BOT_PROFILE", "TUGASKAWAN_INSTAGRAM", "TUGASKAWAN_WHATSAPP"]);
  if (settingsError) throw new Error(`Gagal membaca BotSetting: ${settingsError.message}`);
  const settings = Object.fromEntries((settingsRows || []).map((row) => [row.key, String(row.value ?? "").trim()]));
  const profile = String(settings.BOT_PROFILE || "").toLowerCase();
  if (!/^[a-z0-9_-]{1,50}$/.test(profile)) {
    throw new Error("BotSetting.BOT_PROFILE kosong atau tidak valid.");
  }

  const { data: row, error: profileError } = await supabase
    .from("BotProfileConfig")
    .select("profile,brand,shortBrand,path,instagram,whatsapp,promo")
    .eq("profile", profile)
    .maybeSingle();
  if (profileError) throw new Error(`Gagal membaca BotProfileConfig: ${profileError.message}`);
  if (!row || row.profile !== profile) {
    throw new Error(`BotProfileConfig tidak ditemukan untuk profil aktif "${profile}".`);
  }
  if (!row.brand?.trim() || !row.shortBrand?.trim() || !row.promo?.trim()) {
    throw new Error(`BotProfileConfig "${profile}" belum memiliki brand atau promo.`);
  }
  if (!/^\/[A-Za-z0-9/_-]*$/.test(String(row.path || ""))) {
    throw new Error(`BotProfileConfig "${profile}" memiliki path website yang tidak valid.`);
  }

  const instagram = profile === "tugaskawan" && settings.TUGASKAWAN_INSTAGRAM
    ? settings.TUGASKAWAN_INSTAGRAM
    : row.instagram;
  const whatsapp = profile === "tugaskawan" && settings.TUGASKAWAN_WHATSAPP
    ? settings.TUGASKAWAN_WHATSAPP
    : row.whatsapp;
  ACTIVE_PROFILE = profile;
  PROFILE_BRAND = row.brand.trim();
  PROFILE_SHORT_BRAND = row.shortBrand.trim();
  PROFILE_PATH = row.path;
  DEFAULT_INSTAGRAM_URL = profileInstagramUrl(instagram);
  DEFAULT_WHATSAPP = profileWhatsapp(whatsapp);
  DEFAULT_PROMO = PUBLIC_SITE_URL
    ? row.promo.trim().replace(
        /(Website\s*:\s*)\/[A-Za-z0-9/_-]*/i,
        `$1${PUBLIC_SITE_URL}${PROFILE_PATH}`,
      )
    : row.promo.trim();
}

const pendingReview = new Map();
const pendingAction = new Map();
const keyboardSent = new Set();
let running = true;
let botUsername = "";

function scopeKey(chatId, threadId) {
  return `${chatId}:${threadId || 0}`;
}

function normalizeHandle(value) {
  const clean = String(value ?? "").trim().replace(/^@/, "").toLowerCase();
  return /^[a-z0-9_]{4,32}$/.test(clean) ? clean : null;
}

function makeContext(chat, from = null, explicitThreadId = null) {
  const threadId = explicitThreadId || chat?.message_thread_id || null;
  return {
    chatId: String(chat?.id ?? ""),
    threadId: threadId && Number(threadId) > 0 ? Number(threadId) : null,
    isTopic: Boolean(chat?.is_topic_message || (threadId && Number(threadId) > 0)),
    chat: chat || {},
    from: from || {},
    key: scopeKey(chat?.id, threadId),
  };
}

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function telegram(method, payload = {}, attempt = 0) {
  let response;
  try {
    response = await fetch(`https://api.telegram.org/bot${TOKEN}/${method}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
  } catch (error) {
    if (attempt < 2) {
      await sleep(700 * (attempt + 1));
      return telegram(method, payload, attempt + 1);
    }
    throw error;
  }
  const data = await response.json().catch(() => ({}));
  if (!response.ok || !data.ok) {
    const retryAfter = Number(data?.parameters?.retry_after || 0);
    if (response.status === 429 && attempt < 3 && retryAfter > 0) {
      await sleep((retryAfter + 1) * 1000);
      return telegram(method, payload, attempt + 1);
    }
    throw new Error(data.description || `Telegram HTTP ${response.status}`);
  }
  return data.result;
}

async function send(ctx, text, extra = {}) {
  const payload = {
    chat_id: ctx.chatId,
    ...(ctx.threadId ? { message_thread_id: ctx.threadId } : {}),
    text,
    disable_web_page_preview: true,
    ...extra,
  };
  return telegram("sendMessage", payload);
}

function escapeHtml(text) {
  return String(text ?? "").replace(/[&<>]/g, (char) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;" })[char]);
}

function isLokerSumbarHubPromoText_(message) {
  return /LOKERSUMBARHUB\s+BY\s+SUMBARHUB|Informasi Lowongan Kerja Sumatera Barat|Cari lowongan kerja terbaru|Fitur untuk Pencari Kerja|Untuk Perusahaan|Temukan peluang,\s*bangun karier|@lokersumbarhub|sumbarhub\.id\/loker/i.test(String(message || ""));
}

function isStalePromoForProfile_(message, profile) {
  const text = String(message || "");
  if (String(profile || "").toLowerCase() === "tugaskawan") {
    return isLokerSumbarHubPromoText_(text) || /\bKAWANNUGAS\b|@kawannugas\.id|\bjoki\b/i.test(text);
  }
  return false;
}

function isStalePromoRow_(row) {
  if (!row) return false;
  const channels = `${row.instagramUrl || ""} ${row.ctaUrl || ""}`;
  return isStalePromoForProfile_(row.message, ACTIVE_PROFILE)
    || (ACTIVE_PROFILE === "tugaskawan" && /lokersumbarhub|kawannugas\.id/i.test(channels));
}

async function getPromo() {
  const { data, error } = await supabase.from("BotPromo").select("*").eq("id", "default").maybeSingle();
  if (error) throw error;
  if (data && !isStalePromoRow_(data)) return data;
  const { data: created, error: createError } = await supabase
    .from("BotPromo")
    .upsert(
      {
        id: "default",
        message: DEFAULT_PROMO,
        ctaUrl: DEFAULT_INSTAGRAM_URL,
        instagramUrl: DEFAULT_INSTAGRAM_URL,
        whatsapp: DEFAULT_WHATSAPP,
        ...(data ? { enabled: data.enabled !== false } : { enabled: true }),
      },
      { onConflict: "id" },
    )
    .select()
    .single();
  if (createError) throw createError;
  return created;
}

function normalizeWhatsapp(value) {
  const digits = String(value ?? "").replace(/\D/g, "");
  if (!digits) return null;
  if (digits.startsWith("0")) return `62${digits.slice(1)}`;
  if (digits.startsWith("62")) return digits;
  if (digits.startsWith("8")) return `62${digits}`;
  return digits.length >= 8 && digits.length <= 15 ? digits : null;
}

function whatsappLink(value) {
  const phone = normalizeWhatsapp(value || DEFAULT_WHATSAPP);
  return phone ? `https://wa.me/${phone}` : null;
}

function normalizeInstagramUrl(value) {
  const url = String(value ?? "").trim();
  return isTelegramSafeUrl(url) ? url : DEFAULT_INSTAGRAM_URL;
}

function instagramHandleFromUrl(url) {
  try {
    const path = new URL(normalizeInstagramUrl(url)).pathname.replace(/\/+$/, "");
    const handle = path.split("/").filter(Boolean)[0];
    return handle ? `@${handle}` : "";
  } catch {
    return "";
  }
}

function promoChannels(promo = {}) {
  return {
    instagramUrl: normalizeInstagramUrl(promo?.instagramUrl),
    whatsapp: normalizeWhatsapp(promo?.whatsapp || DEFAULT_WHATSAPP),
    ctaUrl: promo?.ctaUrl && isTelegramSafeUrl(promo.ctaUrl) ? promo.ctaUrl : null,
  };
}

async function registerSubscriber(ctx) {
  if (!ctx.chatId) return;
  const key = scopeKey(ctx.chatId, ctx.threadId);
  const payload = {
    chatId: ctx.chatId,
    messageThreadId: ctx.threadId,
    isTopic: ctx.isTopic,
    chatTitle: ctx.chat.title || null,
    firstName: ctx.from?.first_name || null,
    username: normalizeHandle(ctx.from?.username),
    type: ctx.chat.type || "private",
    lastSeenAt: new Date().toISOString(),
  };
  const { data: existing, error: selectError } = await supabase
    .from("BotSubscriber")
    .select("id")
    .eq("key", key)
    .maybeSingle();
  if (!selectError && existing) {
    const { error } = await supabase.from("BotSubscriber").update(payload).eq("key", key);
    if (error) console.error("registerSubscriber update error:", error.message);
    return;
  }
  const { error: insertError } = await supabase.from("BotSubscriber").insert({
    id: `sub_${randomBytes(8).toString("hex")}`,
    key,
    ...payload,
  });
  if (insertError) {
    // Balapan dua update untuk key yang sama: coba update sekali lagi.
    const { error: retryError } = await supabase.from("BotSubscriber").update(payload).eq("key", key);
    if (retryError) console.error("registerSubscriber insert error:", insertError.message);
  }
}

async function removeSubscriberChat(chatId) {
  if (!chatId) return;
  const { error } = await supabase.from("BotSubscriber").delete().eq("chatId", String(chatId));
  if (error) console.error("removeSubscriberChat error:", error.message);
}

async function getAdminChatIds() {
  const { data, error } = await supabase.from("BotAdmin").select("chatId").not("chatId", "is", null);
  if (error) {
    console.error("getAdminChatIds error:", error.message);
    return ENV_ADMIN_IDS;
  }
  const dbIds = (data || []).map((row) => String(row.chatId)).filter(Boolean);
  return Array.from(new Set(dbIds.length ? dbIds : ENV_ADMIN_IDS));
}

async function bindAdminIdentity(chatId, username) {
  if (!chatId || !username) return;
  try {
    const { data: row } = await supabase
      .from("BotAdmin")
      .select("id, username")
      .eq("chatId", chatId)
      .maybeSingle();
    if (!row || row.username === username) return;
    await supabase
      .from("BotAdmin")
      .update({ username, updatedAt: new Date().toISOString() })
      .eq("id", row.id);
  } catch {
    // Username sudah dipakai admin lain atau gagal update; akses admin tetap jalan.
  }
}

async function syncEnvAdmins() {
  const ids = ENV_ADMIN_IDS; // fallback darurat saja
  for (const chatId of ids) {
    const { data: existing } = await supabase.from("BotAdmin").select("id").eq("chatId", chatId).maybeSingle();
    if (existing) continue;
    const { error } = await supabase.from("BotAdmin").insert({
      id: `adm_${randomBytes(8).toString("hex")}`,
      chatId,
      label: "Admin (fallback env)",
    });
    if (error) console.error("syncEnvAdmins error:", error.message);
  }
}

async function isAdmin(ctx) {
  const username = normalizeHandle(ctx.from?.username);
  const chatId = String(ctx.chatId || "");
  const userId = ctx.from?.id ? String(ctx.from.id) : null;
  const candidateIds = Array.from(new Set([chatId, userId].filter(Boolean)));
  if (candidateIds.some((id) => ENV_ADMIN_IDS.includes(id))) {
    for (const id of candidateIds) await bindAdminIdentity(id, username);
    return true;
  }

  for (const id of candidateIds) {
    const { data: byChat } = await supabase.from("BotAdmin").select("id, chatId, username").eq("chatId", id).limit(1);
    if (byChat?.length) {
      await bindAdminIdentity(id, username);
      return true;
    }
  }

  if (username) {
    const { data: byUsername } = await supabase
      .from("BotAdmin")
      .select("id, chatId, username")
      .ilike("username", username)
      .limit(1);
    if (byUsername?.length) {
      if (!byUsername[0].chatId) {
        const bindId = userId || chatId;
        await supabase.from("BotAdmin").update({ chatId: bindId, updatedAt: new Date().toISOString() }).eq("id", byUsername[0].id);
      }
      return true;
    }
  }
  return false;
}

function isTelegramSafeUrl(url) {
  if (!/^https?:\/\//i.test(url)) return false;
  try {
    const host = new URL(url).hostname;
    return !["localhost", "127.0.0.1", "0.0.0.0", "::1"].includes(host);
  } catch {
    return false;
  }
}


function normalizeInstagramUrl(value) {
  const raw = String(value ?? "").trim();
  if (!raw) return DEFAULT_INSTAGRAM_URL;
  const withProtocol = /^https?:\/\//i.test(raw)
    ? raw
    : "https://www.instagram.com/" + raw.replace(/^@/, "").replace(/^instagram\.com\//i, "") + "/";
  try {
    const url = new URL(withProtocol);
    if (!/instagram\.com$/i.test(url.hostname) && !/\.instagram\.com$/i.test(url.hostname)) return DEFAULT_INSTAGRAM_URL;
    url.protocol = "https:";
    if (!url.pathname.endsWith("/")) url.pathname += "/";
    return url.toString();
  } catch {
    return DEFAULT_INSTAGRAM_URL;
  }
}

function instagramHandleFromUrl(url) {
  try {
    const parsed = new URL(normalizeInstagramUrl(url));
    const part = parsed.pathname.split("/").filter(Boolean)[0];
    return part ? "@" + part : "";
  } catch {
    const fallback = DEFAULT_INSTAGRAM_URL.split("/").filter(Boolean).pop();
    return fallback ? "@" + fallback : "";
  }
}

function normalizeWhatsapp(value) {
  const digits = String(value ?? "").replace(/[^\d]/g, "");
  if (!digits) return DEFAULT_WHATSAPP;
  if (digits.startsWith("62")) return "0" + digits.slice(2);
  if (digits.startsWith("0")) return digits;
  return "0" + digits;
}

function whatsappLink(value) {
  const digits = normalizeWhatsapp(value).replace(/[^\d]/g, "");
  const wa = digits.startsWith("0") ? "62" + digits.slice(1) : digits;
  return "https://wa.me/" + wa;
}
function siteUrlForTelegram(path = "") {
  if (SITE_URL.startsWith("https://") && isTelegramSafeUrl(SITE_URL)) return `${SITE_URL}${path}`;
  return null;
}

const REPLY_ADMIN = {
  keyboard: [
    [{ text: "📊 Menu" }, { text: "📢 Promosi" }, { text: "📣 Siaran" }],
    [{ text: "👥 Admin" }, { text: "📩 Lead" }, { text: "🔗 Review" }],
    [{ text: "⭐ Testimoni" }, { text: "🆔 Chat ID" }],
  ],
  resize_keyboard: true,
  is_persistent: true,
};
const REPLY_PUBLIC = {
  keyboard: [[{ text: "💬 Konsultasi" }, { text: "🆔 Chat ID" }]],
  resize_keyboard: true,
  is_persistent: true,
};



function publicPromoKeyboard(promo = {}) {
  const ch = promoChannels(promo);
  const rows = [];
  const wa = whatsappLink(ch.whatsapp);
  rows.push([{ text: "?? Chat WhatsApp Admin", url: wa }]);
  rows.push([{ text: "?? Instagram " + instagramHandleFromUrl(ch.instagramUrl), url: ch.instagramUrl }]);
  rows.push([{ text: "?? Chat ID Saya", callback_data: "c:chatid" }]);
  return { inline_keyboard: rows };
}

function menuKeyboard() {
  return {
    inline_keyboard: [
      [{ text: "📢 Promosi", callback_data: "p:home" }, { text: "📣 Broadcast", callback_data: "b:home" }],
      [{ text: "👥 Admin Bot", callback_data: "a:home" }, { text: "📑 Topik", callback_data: "top:home" }],
      [{ text: "📩 Lead", callback_data: "l:home" }, { text: "🔗 Review", callback_data: "r:home" }, { text: "⭐ Testimoni", callback_data: "t:home" }],
      [{ text: "📝 Buat Request", callback_data: "act:request" }, { text: "🆔 Chat ID", callback_data: "c:chatid" }],
      ...(siteUrlForTelegram() ? [[{ text: "🌐 Buka Website", url: siteUrlForTelegram("/#konsultasi") }]] : []),
      [{ text: "❌ Tutup Menu", callback_data: "x:close" }],
    ],
  };
}

function promoMenuKeyboard(promo) {
  return {
    inline_keyboard: [
      [{ text: "👁 Pratinjau /start", callback_data: "p:preview" }],
      [{ text: "✏️ Ubah Teks", callback_data: "act:promo_text" }, { text: "🔗 Atur Tombol", callback_data: "act:promo_url" }],
      [{ text: "📱 Atur WhatsApp", callback_data: "act:promo_wa" }, { text: "📍 Atur Instagram", callback_data: "act:promo_ig" }],
      [{ text: promo.enabled ? "🔴 Nonaktifkan" : "🟢 Aktifkan", callback_data: promo.enabled ? "p:off" : "p:on" }],
      [{ text: "📤 Siarkan Promo /start", callback_data: "p:broadcast_confirm" }],
      [{ text: "◀️ Menu Utama", callback_data: "m:home" }],
    ],
  };
}

function backKeyboard(includeCancel = true) {
  const rows = [[{ text: "◀️ Menu Utama", callback_data: "m:home" }]];
  if (includeCancel) rows.push([{ text: "❌ Batal", callback_data: "x:cancel" }]);
  return { inline_keyboard: rows };
}

async function showScreen(ctx, messageId, text, keyboard) {
  if (messageId) {
    try {
      await telegram("editMessageText", {
        chat_id: ctx.chatId,
        message_id: messageId,
        text,
        disable_web_page_preview: true,
        reply_markup: keyboard,
      });
      return;
    } catch {
      await telegram("editMessageReplyMarkup", { chat_id: ctx.chatId, message_id: messageId }).catch(() => undefined);
    }
  }
  await send(ctx, text, { reply_markup: keyboard });
}

async function setReplyKeyboard(ctx, admin) {
  // Reply keyboard hanya dikirim di chat privat agar grup/topik tidak penuh tombol.
  if (ctx.chat?.type && ctx.chat.type !== "private") return;
  const key = `${ctx.key}:${admin ? "admin" : "public"}`;
  if (keyboardSent.has(key)) return;
  await send(
    ctx,
    admin ? "⌨️ Tombol cepat admin aktif. Pilih di bawah atau buka 📊 Menu." : "⌨️ Pilih tombol di bawah untuk mulai.",
    { reply_markup: admin ? REPLY_ADMIN : REPLY_PUBLIC },
  ).then(() => keyboardSent.add(key)).catch(() => undefined);
}

async function sendPromo(ctx, promoOverride = null) {
  const promo = promoOverride || (await getPromo());
  const text = promo.enabled === false
    ? "Halo! 👋 Untuk konsultasi & pemesanan, silakan buka tautan di bawah."
    : promo.message;
  let channels = promo;
  if (!promo.whatsapp || !promo.instagramUrl) {
    const base = await getPromo();
    channels = {
      ...promo,
      whatsapp: promo.whatsapp || base.whatsapp || DEFAULT_WHATSAPP,
      instagramUrl: promo.instagramUrl || base.instagramUrl || DEFAULT_INSTAGRAM_URL,
    };
  }
  await send(ctx, text, { reply_markup: publicPromoKeyboard(channels) });
}

async function handleStart(ctx) {
  await registerSubscriber(ctx);
  const admin = await isAdmin(ctx);
  await sendPromo(ctx);
  if (admin) {
    await send(ctx, "🛠 Anda terdaftar sebagai admin bot. Buka panel tombol di bawah.", {
      reply_markup: {
        inline_keyboard: [[{ text: "📊 Buka Menu Admin", callback_data: "m:home" }]],
      },
    }).catch(() => undefined);
  }
  await setReplyKeyboard(ctx, admin);
}

async function handleMenu(ctx, messageId = null) {
  await showScreen(
    ctx,
    messageId,
    `🛠 Menu Admin ${PROFILE_SHORT_BRAND}\n\nPilih tombol di bawah. Semua perintah /slash tetap tersedia, dan balasan otomatis mengikuti topik grup tempat Anda menekan tombol.`,
    menuKeyboard(),
  );
  await setReplyKeyboard(ctx, true);
}

async function handleChatId(ctx, messageId = null) {
  await registerSubscriber(ctx);
  const admin = await isAdmin(ctx);
  const topicLine = ctx.isTopic ? `\n🧵 Topic ID: ${ctx.threadId}` : "";
  await showScreen(
    ctx,
    messageId,
    [
      `🆔 Chat ID: ${ctx.chatId}`,
      ctx.chat.title ? `💬 Group: ${escapeHtml(ctx.chat.title)}` : "",
      topicLine,
      ctx.from?.username ? `👤 Username: @${escapeHtml(ctx.from.username)}` : "",
      "",
      admin ? "✅ Akun ini terdaftar sebagai admin bot." : "Berikan Chat ID / Topic ID ini ke admin untuk pengaturan broadcast.",
    ].filter(Boolean).join("\n"),
    admin ? backKeyboard(false) : { inline_keyboard: [[{ text: "🆔 Chat ID Saya", callback_data: "c:chatid" }]] },
  );
}

async function handleAdminList(ctx, messageId = null, notice = "") {
  const [admins, effective, subscribers] = await Promise.all([
    supabase.from("BotAdmin").select("id, chatId, username, label").order("createdAt", { ascending: true }),
    getAdminChatIds(),
    supabase.from("BotSubscriber").select("key, chatId, messageThreadId, isTopic, chatTitle, firstName, username").order("lastSeenAt", { ascending: false }).limit(40),
  ]);
  const dbRows = admins.data || [];
  const lines = dbRows.map((a) => `• ${a.chatId || "⚠️ belum terhubung"} ${a.username ? `(@${a.username})` : ""} — ${a.label || "Admin bot"}`);
  const candidates = (subscribers.data || [])
    .filter((s) => /^\d{5,20}$/.test(String(s.chatId)) && !effective.includes(String(s.chatId)) && s.username)
    .slice(0, 8);
  const subLines = candidates.map((s) => `• @${s.username} (${s.chatId})`);

  const rows = [];
  for (const admin of dbRows.slice(0, 8)) {
    const name = String(admin.username ? `@${admin.username}` : admin.chatId || admin.id).slice(0, 22);
    rows.push([
      { text: `✏️ ${name}`, callback_data: `edadm:${admin.id}` },
      { text: `➖ ${String(admin.chatId || name).slice(0, 18)}`, callback_data: `del:${admin.id}` },
    ]);
  }
  for (const sub of candidates.slice(0, 6)) {
    rows.push([{ text: `➕ @${String(sub.username).slice(0, 24)}`, callback_data: `addu:${sub.username}` }]);
  }
  rows.push(
    [{ text: "⌨️ Tambah @username / ID", callback_data: "act:admin_add" }, { text: "⌨️ Hapus Manual", callback_data: "act:admin_remove" }],
    [{ text: "◀️ Menu Utama", callback_data: "m:home" }],
  );

  await showScreen(
    ctx,
    messageId,
    [
      notice,
      `👥 Admin efektif (${effective.length}): ${effective.join(", ")}`,
      "",
      `Tersimpan di database (${lines.length}):`,
      ...(lines.length ? lines : ["(kosong)"]),
      "",
      `Username terbaru yang bisa ditambah (${subLines.length}):`,
      ...(subLines.length ? subLines : ["(kosong) — minta calon admin kirim /chatid dulu"]),
    ].filter(Boolean).join("\n"),
    { inline_keyboard: rows },
  );
}

async function addAdminChat(ctx, rest) {
  const parts = String(rest || "").trim().split(/\s+/);
  const raw = String(parts[0] || "").replace(/^@/, "");
  const label = parts.slice(1).join(" ").slice(0, 80) || null;
  const isId = /^\d{5,20}$/.test(raw);
  const username = !isId ? normalizeHandle(raw) : null;
  if (!isId && !username) {
    return { ok: false, notice: "⚠️ Masukkan Chat ID (5–20 digit) atau @username Telegram, contoh: @jimmyyran" };
  }

  let chatId = isId ? raw : null;
  if (!chatId && username) {
    try {
      const { data } = await telegram("getChat", { chat_id: `@${username}` });
      if (data?.id) chatId = String(data.id);
    } catch {
      chatId = null;
    }
  }

  const existing = chatId
    ? (await supabase.from("BotAdmin").select("id, chatId, username").or(`chatId.eq.${chatId}${username ? `,username.eq.${username}` : ""}`).limit(1)).data?.[0]
    : username
      ? (await supabase.from("BotAdmin").select("id, chatId, username").ilike("username", username).limit(1)).data?.[0]
      : null;

  const payload = {
    ...(chatId ? { chatId } : {}),
    ...(username ? { username } : {}),
    ...(label ? { label } : {}),
    updatedAt: new Date().toISOString(),
  };
  const { error } = existing
    ? await supabase.from("BotAdmin").update(payload).eq("id", existing.id)
    : await supabase.from("BotAdmin").insert({ id: `adm_${randomBytes(8).toString("hex")}`, ...payload });
  if (error) return { ok: false, notice: `Gagal menambah admin: ${error.message}` };
  if (chatId) {
    await send(
      makeContext({ id: Number(chatId), type: "private" }),
      `✅ Anda sekarang admin bot ${PROFILE_SHORT_BRAND}. Tekan 📊 Menu atau ketik /menu untuk mulai.`,
    ).catch(() => undefined);
  }
  return {
    ok: true,
    notice: chatId
      ? `✅ Admin ${username ? `@${username} (${chatId})` : chatId} tersimpan di database & dikirimi notifikasi.`
      : `✅ @${username} tersimpan di database. Chat ID akan otomatis terisi saat akun tersebut mengirim pesan ke bot.`,
  };
}

async function removeAdminChat(ctx, restOrId) {
  const target = String(restOrId || "").trim().replace(/^@/, "");
  if (!/^[a-zA-Z0-9_-]{5,40}$/.test(target)) return { ok: false, notice: "⚠️ Format hapus: /adminremove <chatId|@username>" };
  const { data, error } = await supabase
    .from("BotAdmin")
    .delete()
    .or(`id.eq.${target},chatId.eq.${target},username.ilike.${target}`)
    .select("id, chatId, username");
  if (error) return { ok: false, notice: `Gagal menghapus admin: ${error.message}` };
  if (!data?.length) return { ok: false, notice: "⚠️ Admin tidak ditemukan di database." };
  return { ok: true, notice: `✅ Admin ${data[0].username ? `@${data[0].username}` : data[0].chatId || target} dihapus dari database.` };
}

async function updateAdminChat(adminId, rawText) {
  const { data: existing } = await supabase
    .from("BotAdmin")
    .select("id, chatId, username, label")
    .eq("id", adminId)
    .maybeSingle();
  if (!existing) return { ok: false, notice: "⚠️ Admin tidak ditemukan di database." };

  const text = String(rawText || "").trim();
  if (!text) return { ok: false, notice: "⚠️ Kirim @username dan/atau Chat ID baru." };
  const [mainPart, ...labelParts] = text.split("|");
  const tokens = mainPart.trim().split(/\s+/).filter(Boolean);
  let chatId = existing.chatId;
  let username = existing.username;
  let matched = false;
  for (const token of tokens) {
    const clean = token.replace(/^@/, "");
    if (token === "-") {
      username = null;
      matched = true;
    } else if (/^-?\d{5,20}$/.test(clean)) {
      chatId = clean;
      matched = true;
    } else {
      const handle = normalizeHandle(clean);
      if (!handle) {
        return { ok: false, notice: "⚠️ Token tidak valid. Contoh: @jimmyyran 7870070178 | Admin utama" };
      }
      username = handle;
      matched = true;
    }
  }
  if (!matched && labelParts.length === 0) {
    return { ok: false, notice: "⚠️ Kirim @username dan/atau Chat ID baru." };
  }
  const payload = {
    ...(chatId ? { chatId } : {}),
    username: username || null,
    ...(labelParts.length ? { label: labelParts.join("|").trim().slice(0, 80) || null } : {}),
    updatedAt: new Date().toISOString(),
  };
  const { error } = await supabase.from("BotAdmin").update(payload).eq("id", existing.id);
  if (error) return { ok: false, notice: `Gagal memperbarui admin: ${error.message}` };
  return {
    ok: true,
    notice: `✅ Admin diperbarui: ${username ? `@${username}` : ""}${username && chatId ? " / " : ""}${chatId || ""}`.trim(),
  };
}

async function handlePromosi(ctx, argsText, messageId = null) {
  const args = argsText.trim();
  const promo = await getPromo();

  if (!args) {
    await showScreen(
      ctx,
      messageId,
      [
        `📢 Promosi /start (${promo.enabled ? "AKTIF" : "NONAKTIF"})`,
        "",
        promo.message,
        "",
        `WhatsApp: ${promo.whatsapp || DEFAULT_WHATSAPP}`,
        `Instagram: ${promo.instagramUrl || DEFAULT_INSTAGRAM_URL}`,
        `Tombol tambahan: ${promo.ctaUrl || "(tidak ada)"}`,
        "",
        "Pilih tombol di bawah, atau ketik /promosi <teks>.",
      ].join("\n"),
      promoMenuKeyboard(promo),
    );
    return;
  }

  const lower = args.toLowerCase();
  if (lower === "on" || lower === "off") {
    const enabled = lower === "on";
    await supabase.from("BotPromo").upsert({ id: "default", enabled }, { onConflict: "id" });
    return handlePromosi(ctx, "", null);
  }

  if (lower === "broadcast") return broadcastPromoNow(ctx, null, messageId);

  if (lower.startsWith("url ")) {
    const raw = args.slice(4).trim();
    const ctaUrl = raw === "-" ? null : raw;
    if (ctaUrl && !isTelegramSafeUrl(ctaUrl)) {
      return send(ctx, "URL harus publik (http/https, bukan localhost). Kirim '-' untuk reset.");
    }
    await supabase.from("BotPromo").upsert({ id: "default", ctaUrl }, { onConflict: "id" });
    return handlePromosi(ctx, "", null);
  }

  if (lower.startsWith("wa ") || lower.startsWith("whatsapp ")) {
    const raw = args.replace(/^(wa|whatsapp)\s+/i, "").trim();
    const digits = raw.replace(/\D/g, "");
    const normalized = normalizeWhatsapp(digits);
    if (!normalized || digits.length < 9 || digits.length > 15) {
      return send(ctx, "Nomor WhatsApp tidak valid. Contoh: 083186076296");
    }
    await supabase.from("BotPromo").upsert({ id: "default", whatsapp: normalized }, { onConflict: "id" });
    return handlePromosi(ctx, "", null);
  }

  if (lower.startsWith("ig ") || lower.startsWith("instagram ")) {
    const raw = args.replace(/^(ig|instagram)\s+/i, "").trim();
    if (!isTelegramSafeUrl(raw)) {
      return send(ctx, "URL Instagram harus publik (http/https, bukan localhost).");
    }
    await supabase.from("BotPromo").upsert({ id: "default", instagramUrl: raw }, { onConflict: "id" });
    return handlePromosi(ctx, "", null);
  }

  if (args.length < 10 || args.length > 3000) {
    return send(ctx, "Pesan promosi harus 10–3000 karakter.");
  }
  if (isStalePromoForProfile_(args, ACTIVE_PROFILE)) {
    return send(ctx, "❌ Promosi TugasKawan tidak boleh memakai teks LokerSumbarHub, KawanNugas, atau joki.");
  }
  await supabase.from("BotPromo").upsert({ id: "default", message: args }, { onConflict: "id" });
  await send(ctx, "✅ Pesan promosi /start diperbarui.", { reply_markup: menuKeyboard() });
}

const SCOPE_LABELS = {
  all: "Semua chat, grup & topik",
  private: "Hanya chat privat",
  groups: "Hanya grup biasa",
  topics: "Hanya topik grup",
  chat: "Satu chat/group",
  topic: "Satu topik tertentu",
};

async function getTargets(scope, targetChatId = null, targetThreadId = null) {
  // Target manual tetap bisa dikirim walau chat/topik belum tercatat di BotSubscriber.
  if (scope === "chat" && targetChatId) {
    const id = String(targetChatId).trim();
    if (!/^-?\d{5,20}$/.test(id)) return [];
    return [{ chatId: id, threadId: null, type: id.startsWith("-") ? "supergroup" : "private", label: id }];
  }
  if (scope === "topic" && targetChatId && targetThreadId) {
    const id = String(targetChatId).trim();
    const thread = Number(targetThreadId);
    if (!/^-?\d{5,20}$/.test(id) || !Number.isInteger(thread) || thread <= 0) return [];
    return [{ chatId: id, threadId: thread, type: "supergroup", label: `${id}#${thread}` }];
  }
  let query = supabase
    .from("BotSubscriber")
    .select("chatId, messageThreadId, isTopic, type, chatTitle, firstName, username");
  if (scope === "private") query = query.eq("type", "private");
  if (scope === "groups") query = query.in("type", ["group", "supergroup"]);
  if (scope === "topics") query = query.eq("isTopic", true);
  if (scope === "chat" && targetChatId) query = query.eq("chatId", targetChatId).eq("isTopic", false);
  if (scope === "topic" && targetChatId && targetThreadId) {
    query = query.eq("chatId", targetChatId).eq("isTopic", true).eq("messageThreadId", Number(targetThreadId));
  }
  const { data, error } = await query;
  if (error) throw error;
  const seen = new Set();
  return (data || [])
    .map((row) => ({
      chatId: String(row.chatId),
      threadId: row.isTopic && row.messageThreadId ? Number(row.messageThreadId) : null,
      type: row.type || "private",
      label: row.chatTitle || row.username || row.firstName || String(row.chatId),
    }))
    .filter((row) => {
      // Chat privat harus positif; grup/supergroup selalu negatif.
      if (row.threadId && !row.chatId.startsWith("-")) return false;
      const key = scopeKey(row.chatId, row.threadId);
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    });
}

async function broadcastPromoNow(ctx, template, messageId = null) {
  const basePromo = await getPromo();
  const staleTemplateMessage = template && isStalePromoForProfile_(template.message, ACTIVE_PROFILE);
  const staleTemplateCta = template && ACTIVE_PROFILE === "tugaskawan"
    && /lokersumbarhub|kawannugas\.id/i.test(String(template.ctaUrl || ""));
  const promo = template
    ? {
        ...basePromo,
        ...template,
        message: staleTemplateMessage ? basePromo.message : (template.message || basePromo.message),
        ctaUrl: staleTemplateCta ? basePromo.ctaUrl : (template.ctaUrl || null),
        instagramUrl: basePromo.instagramUrl || DEFAULT_INSTAGRAM_URL,
        whatsapp: basePromo.whatsapp || DEFAULT_WHATSAPP,
        enabled: true,
      }
    : basePromo;
  const scope = template?.scope || "all";
  const targets = await getTargets(
    scope,
    template?.targetChatId || null,
    template?.targetThreadId || null,
  );
  let sent = 0;
  let failed = 0;
  const errors = [];
  for (const target of targets) {
    try {
      const targetCtx = makeContext(
        { id: Number(target.chatId), message_thread_id: target.threadId, is_topic_message: Boolean(target.threadId) },
        null,
        target.threadId,
      );
      // Pastikan threadId tetap terkirim walau chat object tidak punya message_thread_id.
      targetCtx.threadId = target.threadId;
      await sendPromo(targetCtx, promo);
      sent++;
    } catch (error) {
      failed++;
      if (errors.length < 5) errors.push(`${target.chatId}${target.threadId ? `#${target.threadId}` : ""}: ${error.message}`);
      console.error(`Broadcast gagal ke ${target.chatId}${target.threadId ? `#${target.threadId}` : ""}:`, error.message);
    }
    await new Promise((resolve) => setTimeout(resolve, 60));
  }
  if (template) {
    await supabase.from("BotBroadcast")
      .update({ sentCount: (template.sentCount || 0) + sent, lastSentAt: new Date().toISOString() })
      .eq("id", template.id);
  }
  return showScreen(
    ctx,
    messageId,
    [
      `📤 Siaran "${promo.title || "Promosi /start"}" selesai:`,
      `• ${sent} berhasil`,
      `• ${failed} gagal`,
      `• ${targets.length} target (${SCOPE_LABELS[scope] || scope})`,
      ...(errors.length ? ["", "Detail gagal:", ...errors.map((line) => `• ${line}`)] : []),
    ].join("\n"),
    backKeyboard(false),
  );
}

function broadcastEditorKeyboard(state) {
  const scopeLabel = SCOPE_LABELS[state.scope] || state.scope;
  return {
    inline_keyboard: [
      [{ text: `🎯 Target: ${scopeLabel}`, callback_data: "b:scope_menu" }],
      [
        { text: "✏️ Judul", callback_data: "b:field:title" },
        { text: "✏️ Pesan", callback_data: "b:field:message" },
        { text: "🔗 CTA", callback_data: "b:field:ctaUrl" },
      ],
      ...(state.scope === "chat" || state.scope === "topic"
        ? [[{ text: "🏷 Atur Chat/Group ID", callback_data: "b:field:targetChatId" }]]
        : []),
      ...(state.scope === "topic" ? [[{ text: "🧵 Atur Topic ID", callback_data: "b:field:targetThreadId" }]] : []),
      [{ text: "✅ Simpan Template", callback_data: "b:save" }, { text: "📤 Simpan & Kirim", callback_data: "b:save_send" }],
      [{ text: "◀️ Daftar Siaran", callback_data: "b:home" }, { text: "❌ Batal", callback_data: "x:cancel" }],
    ],
  };
}

function broadcastEditorText(state) {
  return [
    `📣 ${state.id ? "Edit" : "Buat"} Template Broadcast`,
    "",
    `Judul: ${state.title || "(belum diisi)"}`,
    `Target: ${SCOPE_LABELS[state.scope] || state.scope}${state.targetChatId ? ` · chat ${state.targetChatId}` : ""}${state.targetThreadId ? ` · topic ${state.targetThreadId}` : ""}`,
    `CTA: ${state.ctaUrl || "(default)"}`,
    "",
    "Pesan:",
    state.message || "(belum diisi)",
    "",
    "Tekan tombol field untuk mengisi ulang, lalu ✅ Simpan Template.",
  ].join("\n");
}

async function handleBroadcastHome(ctx, messageId = null, notice = "") {
  const [{ data: templates, error }, topics] = await Promise.all([
    supabase.from("BotBroadcast").select("*").order("updatedAt", { ascending: false }).limit(12),
    getTargets("topics"),
  ]);
  if (error) return send(ctx, `Gagal memuat template: ${error.message}`);
  const rows = (templates || []).map((item) => [
    { text: `📤 ${String(item.title).slice(0, 26)}`, callback_data: `b:send_confirm:${item.id}` },
    { text: "✏️", callback_data: `b:edit:${item.id}` },
    { text: "🗑", callback_data: `b:del:${item.id}` },
  ]);
  rows.push([{ text: "➕ Buat Template Baru", callback_data: "b:new" }]);
  rows.push([{ text: "📤 Siarkan Promo /start", callback_data: "p:broadcast_confirm" }]);
  rows.push([{ text: "◀️ Menu Utama", callback_data: "m:home" }]);

  await showScreen(
    ctx,
    messageId,
    [
      notice,
      `📣 Broadcast & Topik`,
      `Template tersimpan: ${(templates || []).length} · Topik grup aktif: ${topics.length}`,
      "",
      "Pilih template untuk kirim (📤), edit (✏️), atau hapus (🗑).",
    ].filter(Boolean).join("\n"),
    { inline_keyboard: rows },
  );
}

async function handleTopicsHome(ctx, messageId = null) {
  const [topics, privates, groups] = await Promise.all([
    getTargets("topics"),
    getTargets("private"),
    getTargets("groups"),
  ]);
  const { data: rows } = await supabase
    .from("BotSubscriber")
    .select("chatId, messageThreadId, isTopic, type, chatTitle, firstName, username, lastSeenAt")
    .order("lastSeenAt", { ascending: false })
    .limit(40);
  const list = (rows || []).filter((row) => {
    if (row.isTopic) return Boolean(row.messageThreadId) && String(row.chatId).startsWith("-");
    if (row.type === "private") return String(row.chatId).startsWith("-") === false;
    return row.type === "group" || row.type === "supergroup";
  });
  const buttons = list.slice(0, 10).map((row) => {
    let label;
    if (row.isTopic) {
      label = `🧵 ${String(row.chatTitle || "Grup").slice(0, 16)} #${row.messageThreadId}`;
    } else if (row.type === "private") {
      label = `💬 ${String(row.username ? `@${row.username}` : row.firstName || row.chatId).slice(0, 20)}`;
    } else {
      label = `👥 ${String(row.chatTitle || row.chatId).slice(0, 20)}`;
    }
    return [{ text: label, callback_data: row.isTopic ? `btopic:${row.chatId}:${row.messageThreadId}` : `bchat:${row.chatId}` }];
  });
  buttons.push([{ text: "📣 Kelola Broadcast", callback_data: "b:home" }]);
  buttons.push([{ text: "◀️ Menu Utama", callback_data: "m:home" }]);
  await showScreen(
    ctx,
    messageId,
    [
      "📑 Target Siaran",
      `• Chat privat (DM): ${privates.length}`,
      `• Grup biasa: ${groups.length}`,
      `• Topik grup: ${topics.length}`,
      "",
      "Tekan salah satu target di bawah untuk membuat broadcast khusus target itu.",
    ].join("\n"),
    { inline_keyboard: buttons },
  );
}

async function handlePendingAction(ctx, text) {
  const action = pendingAction.get(ctx.key);
  if (!action) return false;
  if (action.type === "broadcast_edit") {
    const state = action.state;
    if (action.field === "title") {
      if (text.length < 2 || text.length > 80) return send(ctx, "Judul harus 2–80 karakter. Coba lagi atau ❌ Batal.");
      state.title = text;
    } else if (action.field === "message") {
      if (text.length < 10 || text.length > 3000) return send(ctx, "Pesan harus 10–3000 karakter. Coba lagi atau ❌ Batal.");
      state.message = text;
    } else if (action.field === "ctaUrl") {
      const cta = text === "-" ? null : text;
      if (cta && !isTelegramSafeUrl(cta)) return send(ctx, "URL harus publik http/https (bukan localhost), atau '-' untuk reset.");
      state.ctaUrl = cta;
    } else if (action.field === "targetChatId") {
      if (!/^-?\d{5,20}$/.test(text)) return send(ctx, "Chat/Group ID harus angka 5–20 digit (contoh: -1001234567890).");
      state.targetChatId = text;
      if (state.scope === "topic" && !state.targetThreadId) {
        pendingAction.set(ctx.key, { type: "broadcast_edit", state, field: "targetThreadId" });
        return send(ctx, "🧵 Sekarang kirim Topic ID topik grup tujuan (angka positif):", { reply_markup: backKeyboard() });
      }
    } else if (action.field === "targetThreadId") {
      if (!/^\d{1,10}$/.test(text)) return send(ctx, "Topic ID harus angka positif.");
      state.targetThreadId = Number(text);
    }
    pendingAction.set(ctx.key, { type: "broadcast_edit", state, field: null });
    return showScreen(ctx, null, broadcastEditorText(state), broadcastEditorKeyboard(state));
  }

  pendingAction.delete(ctx.key);
  if (action.type === "promo_text") {
    if (text.length < 10 || text.length > 3000) {
      return send(ctx, "Pesan promosi harus 10–3000 karakter. Coba lagi atau tekan ❌ Batal.", { reply_markup: backKeyboard() });
    }
    if (isStalePromoForProfile_(text, ACTIVE_PROFILE)) {
      return send(ctx, "❌ Promosi TugasKawan tidak boleh memakai teks LokerSumbarHub, KawanNugas, atau joki.", { reply_markup: backKeyboard() });
    }
    await supabase.from("BotPromo").upsert({ id: "default", message: text }, { onConflict: "id" });
    return handlePromosi(ctx, "");
  }
  if (action.type === "promo_url") {
    const ctaUrl = text === "-" ? null : text;
    if (ctaUrl && !isTelegramSafeUrl(ctaUrl)) {
      return send(ctx, "URL harus publik (http/https, bukan localhost). Kirim '-' untuk reset, atau ❌ Batal.", { reply_markup: backKeyboard() });
    }
    await supabase.from("BotPromo").upsert({ id: "default", ctaUrl }, { onConflict: "id" });
    return handlePromosi(ctx, "");
  }
  if (action.type === "promo_wa") {
    const digits = text.replace(/\D/g, "");
    const normalized = normalizeWhatsapp(digits);
    if (!normalized || digits.length < 9 || digits.length > 15) {
      return send(ctx, "Nomor WhatsApp harus 9–15 digit angka (contoh: 083186076296). Coba lagi atau ❌ Batal.", { reply_markup: backKeyboard() });
    }
    await supabase.from("BotPromo").upsert({ id: "default", whatsapp: normalized }, { onConflict: "id" });
    return handlePromosi(ctx, "");
  }
  if (action.type === "promo_ig") {
    if (!isTelegramSafeUrl(text)) {
      return send(ctx, "URL Instagram harus publik (http/https, bukan localhost). Coba lagi atau ❌ Batal.", { reply_markup: backKeyboard() });
    }
    await supabase.from("BotPromo").upsert({ id: "default", instagramUrl: text }, { onConflict: "id" });
    return handlePromosi(ctx, "");
  }
  if (action.type === "admin_add") {
    const result = await addAdminChat(ctx, text);
    return handleAdminList(ctx, null, result.notice);
  }
  if (action.type === "admin_remove") {
    const result = await removeAdminChat(ctx, text);
    return handleAdminList(ctx, null, result.notice);
  }
  if (action.type === "admin_edit") {
    const result = await updateAdminChat(action.adminId, text);
    return handleAdminList(ctx, null, result.notice);
  }
  if (action.type === "request") {
    return handleRequest(ctx, `/request ${text}`);
  }
  return false;
}

async function saveBroadcastTemplate(ctx, state, sendAfter = false) {
  if (!state.title || !state.message) {
    return showScreen(ctx, null, "⚠️ Judul dan pesan wajib diisi sebelum menyimpan.", broadcastEditorKeyboard(state));
  }
  if ((state.scope === "chat" || state.scope === "topic") && !state.targetChatId) {
    return showScreen(ctx, null, "⚠️ Chat/Group ID wajib diisi untuk target ini.", broadcastEditorKeyboard(state));
  }
  if (state.scope === "topic" && !state.targetThreadId) {
    return showScreen(ctx, null, "⚠️ Topic ID wajib diisi untuk target topik tertentu.", broadcastEditorKeyboard(state));
  }
  const payload = {
    title: state.title.slice(0, 80),
    message: state.message.slice(0, 3000),
    ctaUrl: state.ctaUrl || null,
    scope: state.scope,
    targetChatId: state.scope === "chat" || state.scope === "topic" ? state.targetChatId : null,
    targetThreadId: state.scope === "topic" ? state.targetThreadId : null,
    enabled: true,
    updatedAt: new Date().toISOString(),
  };
  const { data, error } = state.id
    ? await supabase.from("BotBroadcast").update(payload).eq("id", state.id).select().single()
    : await supabase.from("BotBroadcast").insert({ id: `bc_${randomBytes(8).toString("hex")}`, ...payload }).select().single();
  if (error) return showScreen(ctx, null, `Gagal menyimpan template: ${error.message}`, broadcastEditorKeyboard(state));
  pendingAction.delete(ctx.key);
  if (sendAfter) return broadcastPromoNow(ctx, data, null);
  return handleBroadcastHome(ctx, null, `✅ Template "${data.title}" tersimpan di database.`);
}

async function handleCallback(cq) {
  const chat = cq.message?.chat;
  if (!chat) return;
  const ctx = makeContext(chat, cq.from, cq.message?.message_thread_id);
  const messageId = cq.message?.message_id;
  const data = String(cq.data || "");
  await telegram("answerCallbackQuery", { callback_query_id: cq.id }).catch(() => undefined);
  await registerSubscriber(ctx);

  if (data === "c:chatid") return handleChatId(ctx, messageId);
  const admin = await isAdmin(ctx);
  if (!admin) return;

  if (data === "x:close" || data === "x:cancel") {
    pendingAction.delete(ctx.key);
    if (data === "x:close") {
      return telegram("deleteMessage", { chat_id: ctx.chatId, message_id: messageId }).catch(() => undefined);
    }
    return showScreen(ctx, messageId, "✅ Dibatalkan.", { inline_keyboard: [[{ text: "◀️ Menu Utama", callback_data: "m:home" }]] });
  }

  if (data === "m:home") return handleMenu(ctx, messageId);
  if (data === "p:home") return handlePromosi(ctx, "", messageId);
  if (data === "p:preview") return sendPromo(ctx);
  if (data === "p:on" || data === "p:off") {
    await supabase.from("BotPromo").upsert({ id: "default", enabled: data === "p:on" }, { onConflict: "id" });
    return handlePromosi(ctx, "", null);
  }
  if (data === "p:broadcast_confirm") {
    const [targets, privates, groups, topics] = await Promise.all([
      getTargets("all"),
      getTargets("private"),
      getTargets("groups"),
      getTargets("topics"),
    ]);
    return showScreen(
      ctx,
      messageId,
      `📤 Kirim promo /start ke ${targets.length} target?\n• Chat privat: ${privates.length}\n• Grup biasa: ${groups.length}\n• Topik grup: ${topics.length}`,
      {
        inline_keyboard: [
          [{ text: "✅ Ya, Siarkan", callback_data: "p:broadcast" }, { text: "❌ Batal", callback_data: "p:home" }],
        ],
      },
    );
  }
  if (data === "p:broadcast") return broadcastPromoNow(ctx, null, messageId);

  if (data === "b:home") return handleBroadcastHome(ctx, messageId);
  if (data === "top:home") return handleTopicsHome(ctx, messageId);
  if (data.startsWith("btopic:") || data.startsWith("bchat:")) {
    const parts = data.split(":");
    const isTopic = parts[0] === "btopic";
    const state = {
      title: "", message: "", ctaUrl: null,
      scope: isTopic ? "topic" : "chat",
      targetChatId: parts[1] || null,
      targetThreadId: isTopic ? Number(parts[2]) || null : null,
    };
    pendingAction.set(ctx.key, { type: "broadcast_edit", state, field: "title" });
    return showScreen(ctx, messageId, `${isTopic ? "🧵 Topik" : "💬 Chat"} ${parts.slice(1).join(":")} dipilih.\n\nKirim judul broadcast:`, backKeyboard());
  }
  if (data === "b:new") {
    const state = { title: "", message: "", ctaUrl: null, scope: "all", targetChatId: null, targetThreadId: null };
    pendingAction.set(ctx.key, { type: "broadcast_edit", state, field: "title" });
    return showScreen(ctx, messageId, "➕ Buat template broadcast baru.\n\nKirim judul (2–80 karakter):", backKeyboard());
  }
  if (data.startsWith("b:edit:")) {
    const id = data.slice(7);
    const { data: template } = await supabase.from("BotBroadcast").select("*").eq("id", id).maybeSingle();
    if (!template) return handleBroadcastHome(ctx, messageId, "⚠️ Template tidak ditemukan.");
    const state = {
      id: template.id, title: template.title, message: template.message, ctaUrl: template.ctaUrl,
      scope: template.scope, targetChatId: template.targetChatId, targetThreadId: template.targetThreadId,
    };
    pendingAction.set(ctx.key, { type: "broadcast_edit", state, field: null });
    return showScreen(ctx, messageId, broadcastEditorText(state), broadcastEditorKeyboard(state));
  }
  if (data.startsWith("b:del:")) {
    const { error } = await supabase.from("BotBroadcast").delete().eq("id", data.slice(6));
    return handleBroadcastHome(ctx, messageId, error ? `Gagal hapus: ${error.message}` : "🗑 Template dihapus.");
  }
  if (data.startsWith("b:send_confirm:")) {
    const id = data.slice(15);
    const { data: template } = await supabase.from("BotBroadcast").select("*").eq("id", id).maybeSingle();
    if (!template) return handleBroadcastHome(ctx, messageId, "⚠️ Template tidak ditemukan.");
    const targets = await getTargets(template.scope, template.targetChatId, template.targetThreadId);
    return showScreen(
      ctx,
      messageId,
      `📤 Kirim "${template.title}" ke ${targets.length} target (${template.scope})?`,
      {
        inline_keyboard: [
          [{ text: "✅ Kirim Sekarang", callback_data: `b:send:${id}` }, { text: "❌ Batal", callback_data: "b:home" }],
        ],
      },
    );
  }
  if (data.startsWith("b:send:")) {
    const { data: template } = await supabase.from("BotBroadcast").select("*").eq("id", data.slice(7)).maybeSingle();
    if (!template) return handleBroadcastHome(ctx, messageId, "⚠️ Template tidak ditemukan.");
    return broadcastPromoNow(ctx, template, messageId);
  }
  if (data === "b:scope_menu") {
    const current = pendingAction.get(ctx.key);
    if (current?.type !== "broadcast_edit") return handleBroadcastHome(ctx, messageId);
    return showScreen(ctx, messageId, "🎯 Pilih target broadcast:", {
      inline_keyboard: [
        [{ text: "🌐 Semua chat, grup & topik", callback_data: "b:scope:all" }],
        [{ text: "💬 Hanya chat privat (DM)", callback_data: "b:scope:private" }, { text: "👥 Hanya grup biasa", callback_data: "b:scope:groups" }],
        [{ text: "🧵 Semua topik grup", callback_data: "b:scope:topics" }, { text: "🏷 Satu chat/group", callback_data: "b:scope:chat" }],
        [{ text: "🧵 Satu topik tertentu", callback_data: "b:scope:topic" }],
        [{ text: "◀️ Kembali ke Editor", callback_data: "b:editor" }],
      ],
    });
  }
  if (data.startsWith("b:scope:")) {
    const current = pendingAction.get(ctx.key);
    if (current?.type !== "broadcast_edit") return handleBroadcastHome(ctx, messageId);
    const scope = data.slice(8);
    current.state.scope = scope;
    if (scope === "chat" || scope === "topic") {
      current.field = "targetChatId";
      pendingAction.set(ctx.key, current);
      return showScreen(ctx, messageId, "Kirim Chat/Group ID (contoh: -1001234567890):", backKeyboard());
    }
    current.state.targetChatId = null;
    current.state.targetThreadId = null;
    current.field = null;
    pendingAction.set(ctx.key, current);
    return showScreen(ctx, messageId, broadcastEditorText(current.state), broadcastEditorKeyboard(current.state));
  }
  if (data === "b:editor") {
    const current = pendingAction.get(ctx.key);
    if (current?.type !== "broadcast_edit") return handleBroadcastHome(ctx, messageId);
    return showScreen(ctx, messageId, broadcastEditorText(current.state), broadcastEditorKeyboard(current.state));
  }
  if (data.startsWith("b:field:")) {
    const current = pendingAction.get(ctx.key);
    if (current?.type !== "broadcast_edit") return handleBroadcastHome(ctx, messageId);
    const field = data.slice(8);
    const prompts = {
      title: "Kirim judul broadcast (2–80 karakter):",
      message: "Kirim isi pesan broadcast (10–3000 karakter):",
      ctaUrl: "Kirim URL tombol CTA publik (http/https), atau '-' untuk reset:",
      targetChatId: "Kirim Chat/Group ID (contoh: -1001234567890):",
      targetThreadId: "Kirim Topic ID (angka positif):",
    };
    if (!prompts[field]) return;
    current.field = field;
    pendingAction.set(ctx.key, current);
    return showScreen(ctx, messageId, prompts[field], backKeyboard());
  }
  if (data === "b:save" || data === "b:save_send") {
    const current = pendingAction.get(ctx.key);
    if (current?.type !== "broadcast_edit") return handleBroadcastHome(ctx, messageId);
    return saveBroadcastTemplate(ctx, current.state, data === "b:save_send");
  }

  if (data === "a:home") return handleAdminList(ctx, messageId);
  if (data.startsWith("addu:")) {
    const result = await addAdminChat(ctx, `@${data.slice(5)}`);
    return handleAdminList(ctx, messageId, result.notice);
  }
  if (data.startsWith("edadm:")) {
    const adminId = data.slice(6);
    pendingAction.set(ctx.key, { type: "admin_edit", adminId });
    return showScreen(
      ctx,
      messageId,
      "✏️ Kirim @username dan/atau Chat ID baru untuk admin ini.\nContoh: @jimmyyran 7870070178 | Admin utama\n(kosongkan username dengan '-' bila perlu)",
      backKeyboard(),
    );
  }
  if (data.startsWith("del:")) {
    const result = await removeAdminChat(ctx, data.slice(4));
    return handleAdminList(ctx, messageId, result.notice);
  }

  if (data.startsWith("act:")) {
    const kind = data.slice(4);
    const prompts = {
      promo_text: "✏️ Kirim teks promosi baru (10–3000 karakter):",
      promo_url: "🔗 Kirim URL tombol CTA publik (http/https), atau '-' untuk reset:",
      promo_wa: `📱 Kirim nomor WhatsApp admin, contoh: ${DEFAULT_WHATSAPP}`,
      promo_ig: `📍 Kirim URL Instagram, contoh: ${DEFAULT_INSTAGRAM_URL}`,
      admin_add: "➕ Kirim @username atau Chat ID admin baru, contoh: @jimmyyran",
      admin_remove: "➖ Kirim Chat ID atau @username admin yang ingin dihapus:",
      request: "📝 Kirim: Nama Klien | Kontak (WA/IG/Telegram)",
    };
    if (!prompts[kind]) return;
    pendingAction.set(ctx.key, { type: kind });
    return showScreen(ctx, messageId, prompts[kind], backKeyboard());
  }

  if (data === "l:home") return send(ctx, await leadsText(["5"]), { reply_markup: backKeyboard(false) });
  if (data === "t:home") return send(ctx, await testimonialsText(["5"]), { reply_markup: backKeyboard(false) });
  if (data === "r:home") return send(ctx, await reviewsText(), { reply_markup: backKeyboard(false) });
}

async function leadsText(args) {
  const limit = Math.max(1, Math.min(20, Number(args[0]) || 5));
  const { data, error } = await supabase
    .from("Lead")
    .select("id, detail, status, createdAt")
    .order("createdAt", { ascending: false })
    .limit(limit);
  if (error) return `Gagal memuat lead: ${error.message}`;
  if (!data?.length) return "Belum ada lead.";
  const lines = data.map((lead, index) => {
    const date = new Date(lead.createdAt).toLocaleString("id-ID");
    const detail = lead.detail.length > 220 ? `${lead.detail.slice(0, 220)}...` : lead.detail;
    return `${index + 1}. [${lead.status}] ${date}\n${escapeHtml(detail)}`;
  });
  return `📩 ${data.length} lead terbaru:\n\n${lines.join("\n\n")}`;
}

async function testimonialsText(args) {
  const limit = Math.max(1, Math.min(20, Number(args[0]) || 5));
  const { data, error } = await supabase
    .from("Testimonial")
    .select("id, clientName, rating, content, published")
    .order("createdAt", { ascending: false })
    .limit(limit);
  if (error) return `Gagal memuat testimoni: ${error.message}`;
  if (!data?.length) return "Belum ada testimoni.";
  const lines = data.map((item, index) =>
    `${index + 1}. ${escapeHtml(item.clientName)} (${item.rating}/5, ${item.published ? "tayang" : "tersembunyi"})\n${escapeHtml(item.content.slice(0, 200))}`,
  );
  return `⭐ ${data.length} testimoni terbaru:\n\n${lines.join("\n\n")}`;
}

async function reviewsText() {
  const { data, error } = await supabase
    .from("ReviewRequest")
    .select("id, token, clientName, contact, channel, status")
    .order("createdAt", { ascending: false })
    .limit(20);
  if (error) return `Gagal memuat review: ${error.message}`;
  if (!data?.length) return "Belum ada permintaan review.";
  const lines = data.map((item, index) =>
    `${index + 1}. ${escapeHtml(item.clientName)} · ${item.channel} · ${item.status}\nTautan: ${siteUrlForTelegram(`/tugaskawan/review/${item.token}`) || `/tugaskawan/review/${item.token}`}\nID: ${item.id}`,
  );
  return `🔗 Permintaan review:\n\n${lines.join("\n\n")}`;
}

async function handleRequest(ctx, text) {
  const rest = text.replace(/^\/request\s*/i, "").trim();
  const [rawName, ...contactParts] = rest.split("|");
  const clientName = (rawName || "").trim();
  const contact = contactParts.join("|").trim();
  if (!clientName || !contact) {
    return send(ctx, "Format: /request Nama Klien | Kontak (WA/IG/Telegram)");
  }
  const token = randomBytes(16).toString("hex");
  const message = `Halo ${clientName}! Boleh minta review singkat untuk layanan ${PROFILE_SHORT_BRAND}? Terima kasih 🙏`;
  const { data, error } = await supabase
    .from("ReviewRequest")
    .insert({ token, clientName, contact, channel: "telegram", message, status: "SENT", sentAt: new Date().toISOString() })
    .select()
    .single();
  if (error) return send(ctx, `Gagal membuat permintaan review: ${error.message}`);
  pendingReview.set(ctx.chatId, data.id);
  await send(
    ctx,
    [
      `✅ Permintaan review untuk ${escapeHtml(clientName)} dibuat.`,
      `Tautan: ${siteUrlForTelegram(`/tugaskawan/review/${token}`) || `/tugaskawan/review/${token}`}`,
      "",
      "Kirim tautan ini ke klien, atau balas pesan bot ini dengan foto + caption review untuk langsung menyimpannya.",
    ].join("\n"),
    { reply_markup: backKeyboard() },
  );
}

async function ensureBucket() {
  const { data: buckets, error: listError } = await supabase.storage.listBuckets();
  if (listError) throw listError;
  if (!buckets?.some((bucket) => bucket.name === BUCKET)) {
    const { error } = await supabase.storage.createBucket(BUCKET, { public: true });
    if (error && !/already exists|duplicate/i.test(error.message)) throw error;
  }
}

async function handlePhotoReview(msg, ctx) {
  const reviewId = pendingReview.get(ctx.chatId);
  if (!reviewId) return;
  const caption = String(msg.caption || "").trim();
  if (caption.length < 10) {
    return send(ctx, "Caption review minimal 10 karakter. Kirim ulang foto dengan caption berisi review.");
  }
  const { data: request, error: requestError } = await supabase
    .from("ReviewRequest")
    .select("id, clientName, status")
    .eq("id", reviewId)
    .single();
  if (requestError || !request) {
    pendingReview.delete(ctx.chatId);
    return send(ctx, "Permintaan review tidak ditemukan.");
  }
  if (request.status === "REPLIED") {
    pendingReview.delete(ctx.chatId);
    return send(ctx, "Review untuk permintaan ini sudah diterima.");
  }
  const fileId = msg.photo[msg.photo.length - 1].file_id;
  const fileInfo = await telegram("getFile", { file_id: fileId });
  const fileResponse = await fetch(`https://api.telegram.org/bot${TOKEN}/file/${fileInfo.file_path}`);
  if (!fileResponse.ok) return send(ctx, "Gagal mengunduh foto dari Telegram.");
  const buffer = Buffer.from(await fileResponse.arrayBuffer());
  await ensureBucket();
  const path = `telegram/${Date.now()}-${randomBytes(8).toString("hex")}.jpg`;
  const { error: uploadError } = await supabase.storage.from(BUCKET).upload(path, buffer, {
    contentType: "image/jpeg",
    upsert: false,
  });
  if (uploadError) return send(ctx, `Gagal mengunggah foto: ${uploadError.message}`);
  const { data: publicUrl } = supabase.storage.from(BUCKET).getPublicUrl(path);
  const { error: insertError } = await supabase.from("Testimonial").insert({
    clientName: request.clientName,
    content: caption.slice(0, 2000),
    rating: 5,
    photoUrl: publicUrl.publicUrl,
    published: true,
    source: "telegram",
  });
  if (insertError) return send(ctx, `Gagal menyimpan testimoni: ${insertError.message}`);
  await supabase
    .from("ReviewRequest")
    .update({ status: "REPLIED", respondedAt: new Date().toISOString() })
    .eq("id", reviewId);
  pendingReview.delete(ctx.chatId);
  await send(ctx, "⭐ Testimoni + foto berhasil disimpan dan ditayangkan di website.");
}

async function handleUpdate(update) {
  if (update.callback_query) return handleCallback(update.callback_query);
  if (update.my_chat_member) {
    const member = update.my_chat_member;
    const chat = member.chat;
    if (!chat?.id) return;
    const status = member.new_chat_member?.status;
    const oldStatus = member.old_chat_member?.status;
    if (["member", "administrator", "creator"].includes(status)) {
      const ctx = makeContext(chat, member.from, null);
      await registerSubscriber(ctx).catch(() => undefined);
      const newlyAdded = !oldStatus || ["left", "kicked"].includes(oldStatus);
      if (newlyAdded && ["group", "supergroup"].includes(chat.type)) {
        const promo = await getPromo().catch(() => null);
        await send(
          ctx,
          [
            `👋 Bot ${PROFILE_SHORT_BRAND} aktif di grup ini.`,
            "Kirim /start atau /chatid di tiap topik agar topik tercatat sebagai target siaran.",
            "Admin bisa buka panel lewat /menu lalu pilih 📑 Topik.",
          ].join("\n"),
          { reply_markup: publicPromoKeyboard(promo || {}) },
        ).catch(() => undefined);
      }
    } else if (["left", "kicked"].includes(status)) {
      await removeSubscriberChat(chat.id);
    }
    return;
  }
  const msg = update.message || update.edited_message || update.channel_post;
  if (!msg || !msg.chat) return;
  const ctx = makeContext(msg.chat, msg.from, msg.message_thread_id);
  const text = String(msg.text || msg.caption || "").trim();

  if (text === "/start" || text.startsWith("/start ")) return handleStart(ctx);
  if (text === "/chatid" || text.startsWith("/chatid ")) return handleChatId(ctx);
  await registerSubscriber(ctx);

  const admin = await isAdmin(ctx);
  const isPrivate = msg.chat.type === "private";
  if (msg.photo?.length && admin) return handlePhotoReview(msg, ctx);
  if (!text) return;

  const isMenuCommand =
    text === "/help" ||
    text === "/menu" ||
    text === "/admin" ||
    text === "/admins" ||
    text.startsWith("/admins ") ||
    text === "/batal" ||
    text === "💬 Konsultasi" ||
    !text.startsWith("/");
  if (isMenuCommand) {
    if (!admin) {
      if (text === "🆔 Chat ID") return handleChatId(ctx);
      if (isPrivate || text === "💬 Konsultasi" || text === "/help") return sendPromo(ctx);
      return;
    }
    if (text === "📊 Menu" || text === "/menu" || text === "/admin") return handleMenu(ctx);
    if (text === "📢 Promosi") return handlePromosi(ctx, "");
    if (text === "📣 Siaran") return handleBroadcastHome(ctx);
    if (text === "👥 Admin" || text === "/admins" || text.startsWith("/admins ")) return handleAdminList(ctx);
    if (text === "📑 Topik") return handleTopicsHome(ctx);
    if (text === "📩 Lead") return send(ctx, await leadsText(["5"]), { reply_markup: backKeyboard(false) });
    if (text === "🔗 Review") return send(ctx, await reviewsText(), { reply_markup: backKeyboard(false) });
    if (text === "⭐ Testimoni") return send(ctx, await testimonialsText(["5"]), { reply_markup: backKeyboard(false) });
    if (text === "🆔 Chat ID") return handleChatId(ctx);
    if (text === "/batal") {
      pendingAction.delete(ctx.key);
      pendingReview.delete(ctx.chatId);
      return send(ctx, "✅ Dibatalkan.", { reply_markup: backKeyboard(false) });
    }
    const handled = await handlePendingAction(ctx, text);
    if (handled !== false) return handled;
    if (!isPrivate && !text.startsWith("/")) return;
  }

  if (!admin) {
    if (!isPrivate) return;
    const promo = await getPromo();
    return send(ctx, `Kirim /start untuk info layanan ${PROFILE_SHORT_BRAND}, atau klik tombol di bawah.`, {
      reply_markup: publicPromoKeyboard(promo),
    });
  }

  if (text.startsWith("/adminadd")) {
    const result = await addAdminChat(ctx, text.slice(9));
    return handleAdminList(ctx, null, result.notice);
  }
  if (text.startsWith("/adminremove")) {
    const result = await removeAdminChat(ctx, text.slice(12));
    return handleAdminList(ctx, null, result.notice);
  }
  if (text === "/promosi" || text.startsWith("/promosi ")) {
    return handlePromosi(ctx, text.replace(/^\/promosi\s*/i, ""));
  }
  if (text === "/broadcast" || text.startsWith("/broadcast ")) {
    const arg = text.slice(10).trim().split(/\s+/);
    if (arg[0] === "send" && arg[1]) {
      const { data: template } = await supabase.from("BotBroadcast").select("*").eq("id", arg[1]).maybeSingle();
      if (!template) return send(ctx, "Template broadcast tidak ditemukan.");
      return broadcastPromoNow(ctx, template);
    }
    return handleBroadcastHome(ctx);
  }
  if (text.startsWith("/leads")) return send(ctx, await leadsText(text.slice(6).trim().split(/\s+/).filter(Boolean)), { reply_markup: backKeyboard(false) });
  if (text.startsWith("/reviews")) return send(ctx, await reviewsText(), { reply_markup: backKeyboard(false) });
  if (text.startsWith("/request")) return handleRequest(ctx, text);
  if (text.startsWith("/testimoni")) return send(ctx, await testimonialsText(text.slice(10).trim().split(/\s+/).filter(Boolean)), { reply_markup: backKeyboard(false) });
  await send(ctx, "Perintah tidak dikenal. Tekan 📊 Menu atau ketik /menu.", { reply_markup: backKeyboard(false) });
}

async function startupPing() {
  const admins = await getAdminChatIds();
  if (admins.length === 0) {
    console.warn("BotAdmin kosong di DB: tambah admin via web admin / /adminadd (username bisa dipakai, chatId auto-bind).");
    return;
  }
  const promo = await getPromo();
  const { count } = await supabase.from("BotSubscriber").select("*", { count: "exact", head: true });
  const { count: topicCount } = await supabase.from("BotSubscriber").select("*", { count: "exact", head: true }).eq("isTopic", true);
  const text = [
    `🤖 Bot @${botUsername} aktif.`,
    `Promosi /start: ${promo.enabled ? "AKTIF" : "NONAKTIF"}`,
    `Admin: ${admins.length} chat · Topik grup: ${topicCount ?? 0} · Subscriber: ${count ?? 0}`,
    "Tekan 📊 Buka Menu Bot untuk panel tombol (balasan mengikuti topik grup).",
  ].join("\n");
  await Promise.all(
    admins.map(async (chatId) => {
      const ctx = makeContext({ id: Number(chatId), type: "private" });
      await send(ctx, text, {
        reply_markup: { inline_keyboard: [[{ text: "📊 Buka Menu Bot", callback_data: "m:home" }]] },
      }).catch(() => undefined);
      await setReplyKeyboard(ctx, true);
    }),
  );
}

async function refreshGroupTitles() {
  const { data } = await supabase.from("BotSubscriber").select("chatId").in("type", ["group", "supergroup"]);
  const chatIds = Array.from(new Set((data || []).map((row) => String(row.chatId))));
  for (const chatId of chatIds) {
    try {
      const chat = await telegram("getChat", { chat_id: chatId });
      await supabase
        .from("BotSubscriber")
        .update({ chatTitle: chat.title || null, type: chat.type || "supergroup" })
        .eq("chatId", chatId);
    } catch (error) {
      console.error(`refreshGroupTitles ${chatId}:`, error.message);
    }
  }
}

async function main() {
  await loadBotProfileConfig();
  const me = await telegram("getMe");
  botUsername = me.username;
  const webhook = await telegram("getWebhookInfo");
  if (webhook.url && process.env.BOT_USE_POLLING !== "1") {
    console.log(`Bot menggunakan webhook Apps Script aktif: ${webhook.url}`);
    console.log("Set BOT_USE_POLLING=1 untuk memaksa mode long polling (menonaktifkan webhook).");
    return;
  }
  if (webhook.url) {
    await telegram("deleteWebhook", { drop_pending_updates: false });
    console.warn("Webhook Telegram dinonaktifkan untuk menggunakan long polling; update tertunda tetap dipertahankan.");
  }
  await getPromo();
  await syncEnvAdmins();
  await refreshGroupTitles().catch(() => undefined);
  const admins = await getAdminChatIds();
  console.log(`Bot aktif: @${botUsername} · ${PROFILE_BRAND} (${admins.length} admin terdaftar)`);
  await startupPing();

  let offset = 0;
  while (running) {
    try {
      const updates = await telegram("getUpdates", {
        offset,
        timeout: 30,
        allowed_updates: ["message", "edited_message", "channel_post", "callback_query", "my_chat_member"],
      });
      for (const update of updates) {
        offset = Math.max(offset, update.update_id + 1);
        try {
          await handleUpdate(update);
        } catch (error) {
          console.error("Handle error:", error.message);
        }
      }
    } catch (error) {
      if (!running) break;
      if (error.message.includes("terminated by other getUpdates request")) {
        throw new Error("Polling dihentikan karena proses bot lain memakai token yang sama. Jalankan hanya satu instance bot.");
      }
      console.error("Polling error:", error.message);
      await new Promise((resolve) => setTimeout(resolve, 3000));
    }
  }
}

process.on("SIGINT", () => { running = false; });
process.on("SIGTERM", () => { running = false; });

module.exports = {
  menuKeyboard,
  promoMenuKeyboard,
  publicPromoKeyboard,
  REPLY_ADMIN,
  REPLY_PUBLIC,
  handleCallback,
  handleUpdate,
  getTargets,
  isAdmin,
  registerSubscriber,
  makeContext,
};

if (require.main === module) {
  main().catch((error) => {
    console.error("Fatal:", error.message);
    process.exit(1);
  });
}
