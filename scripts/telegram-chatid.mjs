import { readFileSync, writeFileSync } from "node:fs";

function loadEnv() {
  try {
    process.loadEnvFile(".env");
  } catch {
    for (const line of readFileSync(".env", "utf8").split(/\r?\n/)) {
      const match = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$/);
      if (match && !process.env[match[1]]) {
        process.env[match[1]] = match[2].replace(/^["']|["']$/g, "");
      }
    }
  }
}

function setEnvValue(content, key, value) {
  const line = new RegExp(`^${key}=.*$`, "m");
  return line.test(content)
    ? content.replace(line, `${key}=${value}`)
    : `${content.trimEnd()}\n${key}=${value}\n`;
}

async function api(method, payload = {}) {
  const response = await fetch(`https://api.telegram.org/bot${process.env.TELEGRAM_BOT_TOKEN}/${method}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok || !data.ok) {
    throw new Error(data.description || `Telegram HTTP ${response.status}`);
  }
  return data.result;
}

async function main() {
  loadEnv();
  if (!process.env.TELEGRAM_BOT_TOKEN) {
    throw new Error("TELEGRAM_BOT_TOKEN belum diisi di .env");
  }
  const me = await api("getMe");
  console.log(`Bot terhubung: @${me.username}`);

  const once = process.argv.includes("--once");
  let offset = 0;
  let chat = null;

  for (let attempt = 0; attempt < 12 && !chat; attempt++) {
    const updates = await api("getUpdates", {
      offset,
      timeout: once ? 0 : 30,
      allowed_updates: ["message", "edited_message", "channel_post"],
    });
    for (const update of updates) {
      offset = Math.max(offset, update.update_id + 1);
      const msg = update.message || update.edited_message || update.channel_post;
      if (msg?.chat) {
        chat = msg.chat;
        break;
      }
    }
    if (once) break;
  }

  if (!chat) {
    console.log(`Belum ada pesan ke @${me.username}. Kirim /start ke bot tersebut, lalu jalankan: npm run bot:chatid`);
    return;
  }

  const chatId = String(chat.id);
  let content = readFileSync(".env", "utf8");
  content = setEnvValue(content, "TELEGRAM_CHAT_ID", chatId);
  if (!process.env.ADMIN_CHAT_IDS) {
    content = setEnvValue(content, "ADMIN_CHAT_IDS", chatId);
  }
  writeFileSync(".env", content);

  await api("sendMessage", {
    chat_id: chatId,
    text: `✅ Chat ID ${chatId} tersimpan. Bot @${me.username} siap mengirim notifikasi lead & review untuk SUMBARHUB (${process.env.BOT_PROFILE || "tugaskawan"}).`,
  });
  console.log(`TELEGRAM_CHAT_ID=${chatId}`);
  console.log(`ADMIN_CHAT_IDS=${process.env.ADMIN_CHAT_IDS || chatId}`);
  console.log("Tersimpan ke .env dan pesan konfirmasi terkirim.");
}

main().catch((error) => {
  console.error("Gagal:", error.message);
  process.exit(1);
});
