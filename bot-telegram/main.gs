// ==========================================
// MAIN / WEBHOOK - Bot Telegram SUMBARHUB (Apps Script)
// ==========================================

function doGet() {
  var missing = cfgMissing();
  return ContentService.createTextOutput(JSON.stringify({
    ok: missing.length === 0,
    name: "SUMBARHUB Telegram Bot" + (CFG.BRAND ? " (" + CFG.BRAND + ")" : ""),
    mode: "apps-script-webhook",
    error: missing.length ? missing.join("; ") : null
  })).setMimeType(ContentService.MimeType.JSON);
}

function isValidSecret(e) {
  if (!CFG.WEBHOOK_SECRET) return true;
  var got = (e && e.parameter && e.parameter.secret) ? String(e.parameter.secret) : "";
  return got === CFG.WEBHOOK_SECRET;
}

function seenUpdate_(key, ttlSec) {
  try {
    if (!key) return false;
    var cache = CacheService.getScriptCache();
    var k = "seen:" + String(key).slice(0, 200);
    if (cache.get(k)) return true;
    cache.put(k, "1", ttlSec || 120);
    return false;
  } catch (e) {
    return false;
  }
}

function doPost(e) {
  try {
    if (!e || !e.postData || !e.postData.contents) {
      return jsonOut({ ok: true, message: "empty" });
    }
    if (!isValidSecret(e)) {
      return jsonOut({ ok: false, error: "forbidden" });
    }
    var missing = cfgMissing();
    if (missing.length) {
      Logger.log("Bot config unavailable: " + missing.join("; "));
      return jsonOut({ ok: false, error: "bot_configuration_unavailable", details: missing });
    }
    cleanupExtraTriggersOnce_();
    var update = JSON.parse(e.postData.contents);

    // Dedupe: Telegram bisa retry webhook saat respons lambat.
    if (update && update.update_id !== undefined && update.update_id !== null) {
      if (seenUpdate_("upd:" + update.update_id, 21600)) {
        return jsonOut({ ok: true, duplicate: true });
      }
    }
    // Dedupe callback_query (klik ganda / retry)
    if (update && update.callback_query && update.callback_query.id) {
      if (seenUpdate_("cq:" + update.callback_query.id, 21600)) {
        return jsonOut({ ok: true, duplicate: true });
      }
    }
    // Dedupe message (retry webhook / double delivery)
    var msg = update && (update.message || update.edited_message || update.channel_post);
    if (msg && msg.chat && msg.message_id) {
      var fp = "msg:" + msg.chat.id + ":" + msg.message_id + ":" + String(msg.date || "");
      // Kunci cepat 10 detik: Telegram kadang kirim dua kali update yang sama
      // dalam sekejap. Setelah itu kunci 6 jam supaya tidak diproses dua kali.
      if (seenUpdate_(fp, 10)) {
        return jsonOut({ ok: true, duplicate: true });
      }
      seenUpdate_(fp, 21600);
    }

    handleUpdate(update);
    return jsonOut({ ok: true });
  } catch (err) {
    Logger.log("doPost error: " + err + "\n" + (err && err.stack));
    // tetap 200 agar Telegram tidak retry terus-menerus (penyebab spam)
    return jsonOut({ ok: true, error: String(err && err.message ? err.message : err) });
  }
}

function jsonOut(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}

// ---------- UI helpers ----------
function replyAdmin() {
  return {
    keyboard: [
      [{ text: "🏠 Menu" }, { text: "📣 Promosi" }, { text: "📢 Siaran" }],
      [{ text: "👤 Admin" }, { text: "🧵 Topik" }, { text: "🆔 Chat ID" }]
    ],
    resize_keyboard: true
  };
}
function replyPublic() {
  return { keyboard: [[{ text: "💬 Konsultasi" }, { text: "🆔 Chat ID" }]], resize_keyboard: true };
}
function ik(rows) { return { inline_keyboard: rows }; }
function backKeyboard(includeCancel) {
  var rows = [[{ text: "🏠 Menu Utama", callback_data: "m:home" }]];
  if (includeCancel) rows.push([{ text: "❌ Batal", callback_data: "x:cancel" }]);
  return ik(rows);
}

function publicPromoKeyboard(promo) {
  var ch = promoChannels(promo);
  var rows = [];
  rows.push([{ text: "💬 Chat WhatsApp Admin", url: whatsappLink(ch.whatsapp) }]);
  rows.push([{ text: "📷 Instagram " + instagramHandleFromUrl(ch.instagramUrl), url: ch.instagramUrl }]);
  rows.push([{ text: "🆔 Chat ID Saya", callback_data: "c:chatid" }]);
  if (ch.ctaUrl) rows.push([{ text: "🔗 Buka Link", url: ch.ctaUrl }]);
  return ik(rows);
}

function menuKeyboard() {
  var rows = [
    [{ text: "📣 Promosi", callback_data: "p:home" }, { text: "📢 Broadcast", callback_data: "b:home" }],
    [{ text: "👤 Admin Bot", callback_data: "a:home" }, { text: "🧵 Topik", callback_data: "top:home" }],
    [{ text: "📩 Lead", callback_data: "l:home" }, { text: "📝 Review", callback_data: "r:home" }, { text: "⭐ Testimoni", callback_data: "t:home" }],
    [{ text: "📝 Buat Request", callback_data: "act:request" }, { text: "🆔 Chat ID", callback_data: "c:chatid" }]
  ];
  var web = siteUrlForTelegram(CFG.PROFILE_PATH === "/tugaskawan" ? "/tugaskawan/#konsultasi" : CFG.PROFILE_PATH);
  if (web) rows.push([{ text: "🌐 Buka Website", url: web }]);
  rows.push([{ text: "❌ Tutup Menu", callback_data: "x:close" }]);
  return ik(rows);
}

function promoMenuKeyboard(promo) {
  var autoOn = !!promo.autoBroadcastEnabled;
  var time = promo.autoBroadcastTime || "12:00";
  return ik([
    [{ text: "👁 Pratinjau /start", callback_data: "p:preview" }],
    [{ text: "✏️ Ubah Teks", callback_data: "act:promo_text" }, { text: "🔗 Atur Tombol CTA", callback_data: "act:promo_url" }],
    [{ text: "📱 Atur WhatsApp", callback_data: "act:promo_wa" }, { text: "📷 Atur Instagram", callback_data: "act:promo_ig" }],
    [{ text: promo.enabled ? "🔕 Nonaktifkan" : "🔔 Aktifkan", callback_data: promo.enabled ? "p:off" : "p:on" }],
    [{ text: (autoOn ? "⏰ Auto Harian: ON (" + time + " WIB)" : "⏰ Auto Harian: OFF"), callback_data: "p:auto_toggle" }],
    [{ text: "🕛 Atur Jam Auto (" + time + ")", callback_data: "act:promo_auto_time" }],
    [{ text: "📢 Siarkan Promo /start", callback_data: "p:broadcast_confirm" }],
    [{ text: "🏠 Menu Utama", callback_data: "m:home" }]
  ]);
}

var SCOPE_LABELS = {
  all: "Semua chat, grup & topik",
  private: "Hanya chat privat (DM)",
  groups: "Semua grup & topik (tanpa DM)",
  topics: "Hanya topik grup",
  chat: "Satu chat/group",
  topic: "Satu topik tertentu"
};

// ---------- Update router ----------
function normalizeCmd(text) {
  return String(text || "").trim().toLowerCase().replace(/@[\w_]+$/, "");
}

function configGuardMessage_() {
  var missing = cfgMissing();
  if (!missing.length) return "";
  return "⚠️ Konfigurasi bot belum lengkap: " + missing.join(", ") + ".\n\nIsi Script Properties lalu jalankan setupDiagnose().";
}

function handleUpdate(update) {
  if (!update) return;

  if (update.callback_query) {
    handleCallback(update.callback_query);
    return;
  }

  if (update.my_chat_member) {
    var member = update.my_chat_member;
    var mchat = member.chat;
    if (!mchat || !mchat.id) return;
    var status = member.new_chat_member && member.new_chat_member.status;
    var mctx = makeContext(mchat, member.from, null);
    if (["member","administrator","creator"].indexOf(status) !== -1) {
      try { registerSubscriber(mctx); } catch (e) { Logger.log("my_chat_member register: " + e); }
      // jangan kirim pesan promosi otomatis (bisa jadi spam saat re-add/update). Cukup catat subscriber.
    } else if (["left","kicked"].indexOf(status) !== -1) {
      try { removeSubscriberChat(mchat.id); } catch (e2) {}
    }
    return;
  }

  var msg = update.message || update.edited_message || update.channel_post;
  if (!msg || !msg.chat) return;
  var ctx = makeContext(msg.chat, msg.from, msg.message_thread_id);
  var text = String(msg.text || msg.caption || "").trim();
  var cmd = normalizeCmd(text);

  // /start & /chatid publik (tetap didaftarkan juga agar bisa broadcast)
  if (cmd === "/start" || text.indexOf("/start ") === 0) { registerSubscriber(ctx); handleStart(ctx); return; }
  if (cmd === "/chatid" || cmd === "/id" || text.indexOf("/chatid ") === 0) { registerSubscriber(ctx); handleChatId(ctx); return; }

  try { registerSubscriber(ctx); } catch (e) { Logger.log("registerSubscriber: " + e); }

  var admin = isAdmin(ctx);
  var isPrivate = msg.chat && msg.chat.type === "private";

  if (msg.photo && msg.photo.length && admin) {
    if (handlePhotoReview(msg, ctx)) return;
  }
  if (!text) return;

  // tombol/pesan publik
  if (text === "💬 Konsultasi" || cmd === "/konsultasi") { handleStart(ctx); return; }
  if (text === "🆔 Chat ID" || text === "🆔 Chat ID Saya") { handleChatId(ctx); return; }

  var isPlainText = text.charAt(0) !== "/";
  var isMenuCommand = (cmd === "/help" || cmd === "/menu" || cmd === "/admin" || cmd === "/admins" ||
    cmd.indexOf("/admins ") === 0 || cmd === "/batal" || cmd === "/cancel" || cmd === "/siaran" || cmd === "/broadcast" || isPlainText);

  if (isMenuCommand) {
    if (!admin) {
      // Di grup/topik: diam kecuali command publik.
      if (isPrivate) { handleStart(ctx); return; }
      return;
    }
    // Commands eksplisit / tombol reply keyboard
    if (text === "🏠 Menu" || cmd === "/menu" || cmd === "/admin" || cmd === "/help") { handleMenu(ctx, null); return; }
    if (text === "📣 Promosi" || cmd === "/promosi") { handlePromosi(ctx, "", null); return; }
    if (text === "📢 Siaran" || cmd === "/siaran" || cmd === "/broadcast") { handleBroadcastHome(ctx, null, ""); return; }
    if (text === "👤 Admin" || cmd === "/admins" || cmd.indexOf("/admins ") === 0) { handleAdminList(ctx, null, ""); return; }
    if (text === "🧵 Topik" || cmd === "/topik" || cmd === "/topics") { handleTopicsHome(ctx, null); return; }
    if (text === "📩 Lead" || cmd === "/leads" || cmd === "/lead") { handleLeads(ctx, ["5"]); return; }
    if (text === "📝 Review" || cmd === "/reviews" || cmd === "/review") { handleReviews(ctx); return; }
    if (text === "⭐ Testimoni" || cmd === "/testimoni") { handleTestimonials(ctx, ["5"]); return; }
    if (cmd === "/batal" || cmd === "/cancel") { clearPendingAction(ctx.key); clearPendingReview(ctx.chatId); send(ctx, "✅ Dibatalkan.", { reply_markup: backKeyboard(false) }); return; }

    // Pending action (input teks setelah klik tombol) diprioritaskan.
    var handled = handlePendingAction(ctx, text);
    if (handled) return;

    // PENTING: jangan balas pesan teks biasa di grup/topik (penyebab spam/loop).
    return;
  }

  if (!admin) {
    if (!isPrivate) return;
    send(ctx, "Kirim /start untuk info layanan " + CFG.SHORT_BRAND + ", atau klik tombol di bawah.", { reply_markup: publicPromoKeyboard(getPromo()) });
    return;
  }

  if (cmd.indexOf("/adminadd") === 0) { handleAdminList(ctx, null, addAdminChat(text.slice(text.indexOf(" ") + 1)).notice); return; }
  if (cmd.indexOf("/adminremove") === 0) { handleAdminList(ctx, null, removeAdminChat(text.slice(text.indexOf(" ") + 1)).notice); return; }
  if (cmd === "/promosi" || cmd.indexOf("/promosi ") === 0) { handlePromosi(ctx, text.replace(/^\/promosi(@\w+)?\s*/i, ""), null); return; }
  if (cmd === "/broadcast" || cmd.indexOf("/broadcast ") === 0) {
    var arg = text.replace(/^\/broadcast(@\w+)?\s*/i, "").trim().split(/\s+/);
    if (arg[0] === "send" && arg[1]) {
      var tpl = getBroadcast(arg[1]);
      if (!tpl) { send(ctx, "Template broadcast tidak ditemukan."); return; }
      broadcastPromoNow(ctx, tpl, null); return;
    }
    handleBroadcastHome(ctx, null, ""); return;
  }
  if (cmd === "/siaran" || cmd.indexOf("/siaran ") === 0) { handleBroadcastHome(ctx, null, ""); return; }
  if (cmd.indexOf("/leads") === 0 || cmd.indexOf("/lead") === 0) { handleLeads(ctx, text.replace(/^\/leads?(@\w+)?\s*/i, "").trim().split(/\s+/).filter(Boolean)); return; }
  if (cmd.indexOf("/reviews") === 0 || cmd.indexOf("/review") === 0) { handleReviews(ctx); return; }
  if (cmd.indexOf("/request") === 0) { handleRequest(ctx, text); return; }
  if (cmd.indexOf("/testimoni") === 0) { handleTestimonials(ctx, text.replace(/^\/testimoni(@\w+)?\s*/i, "").trim().split(/\s+/).filter(Boolean)); return; }
  if (cmd === "/help") { handleStart(ctx); return; }

  send(ctx, "Perintah tidak dikenal. Ketik /menu untuk membuka panel admin.", { reply_markup: backKeyboard(false) });
}

// ---------- Handlers ----------
function handleStart(ctx) {
  var promo = getPromo();
  var isPrivate = ctx.chat && ctx.chat.type === "private";
  // Jangan kirim menu admin otomatis saat /start (ini yang bikin terasa spam di group).
  // Cukup kirim promo + reply keyboard publik. Admin buka panel via /menu.
  send(ctx, (promo.enabled === false ? "Halo! 👋 Untuk konsultasi & pemesanan, silakan buka tautan di bawah." : promo.message), {
    reply_markup: publicPromoKeyboard(promo)
  });
  if (isPrivate) {
    tgSendMessage(ctx.chatId, "Pilih tombol di bawah untuk mulai.", { reply_markup: replyPublic() });
  }
}

function handleMenu(ctx, messageId) {
  var isPrivate = ctx.chat && ctx.chat.type === "private";
  if (isPrivate) {
    // Pasang reply keyboard admin sekali-sekali (tanpa spam).
    try {
      var cache = CacheService.getScriptCache();
      var k = "rk:" + String(ctx.chatId);
      if (!cache.get(k)) {
        tgSendMessage(ctx.chatId, "✅ Mode admin aktif.", { reply_markup: replyAdmin() });
        cache.put(k, "1", 21600); // 6 jam
      }
    } catch (e) {}
  }
  showScreen(ctx, messageId,
    "🏠 Menu Admin Bot " + CFG.SHORT_BRAND + "\n\nPilih aksi di bawah. Balasan akan mengikuti chat/topik ini.",
    menuKeyboard());
}

function handleChatId(ctx, messageId) {
  var admin = isAdmin(ctx);
  var topicLine = ctx.isTopic ? "🧵 Topic ID: " + ctx.threadId : "🧵 Topic: (bukan topik / chat biasa)";
  var lines = [
    "🆔 Chat ID: " + ctx.chatId,
    ctx.chat && ctx.chat.title ? "👥 Group: " + ctx.chat.title : "",
    topicLine,
    ctx.from && ctx.from.username ? "🔗 Username: @" + ctx.from.username : "",
    "",
    admin ? "✅ Akun ini terdaftar sebagai admin bot." : "Berikan Chat ID / Topic ID ini ke admin untuk pengaturan broadcast."
  ].filter(Boolean);
  var kb = admin ? backKeyboard(false) : ik([[{ text: "🆔 Chat ID Saya", callback_data: "c:chatid" }]]);
  showScreen(ctx, messageId, lines.join("\n"), kb);
}

function handleAdminList(ctx, messageId, notice) {
  var dbRows = listAdmins();
  var effective = getAdminChatIds();
  var subs = listSubscribers(40);
  var lines = dbRows.map(function (a) {
    return "• " + (a.chatId || "(belum terhubung)") + (a.username ? " (@" + a.username + ")" : "") + " — " + (a.label || "Admin bot");
  });
  var candidates = subs.filter(function (s) {
    return /^\d{5,20}$/.test(String(s.chatId)) && effective.indexOf(String(s.chatId)) === -1 && s.username;
  }).slice(0, 8);
  var subLines = candidates.map(function (s) { return "• @" + s.username + " (" + s.chatId + ")"; });

  var rows = [];
  dbRows.slice(0, 8).forEach(function (admin) {
    var name = String(admin.username ? "@" + admin.username : (admin.chatId || admin.id)).slice(0, 22);
    rows.push([
      { text: "✏️ " + name, callback_data: "edadm:" + admin.id },
      { text: "🗑 " + String(admin.chatId || name).slice(0, 18), callback_data: "del:" + admin.id }
    ]);
  });
  candidates.slice(0, 6).forEach(function (sub) {
    rows.push([{ text: "➕ @" + String(sub.username).slice(0, 24), callback_data: "addu:" + sub.username }]);
  });
  rows.push([{ text: "➕ Tambah @username / ID", callback_data: "act:admin_add" }, { text: "🗑 Hapus Manual", callback_data: "act:admin_remove" }]);
  rows.push([{ text: "🏠 Menu Utama", callback_data: "m:home" }]);

  showScreen(ctx, messageId, [
    notice || "",
    "👤 Admin efektif (" + effective.length + "): " + (effective.join(", ") || "-"),
    "",
    "Tersimpan di database (" + lines.length + "):",
    lines.length ? lines.join("\n") : "(kosong)",
    "",
    "Username terbaru yang bisa ditambah (" + subLines.length + "):",
    subLines.length ? subLines.join("\n") : "(kosong — minta calon admin kirim /chatid dulu)"
  ].filter(Boolean).join("\n"), ik(rows));
}

function handlePromosi(ctx, argsText, messageId) {
  var args = String(argsText || "").trim();
  var promo = getPromo();
  if (!args) {
    showScreen(ctx, messageId, [
      "📣 Promosi /start (" + (promo.enabled ? "AKTIF" : "NONAKTIF") + ")",
      "",
      promo.message,
      "",
      "WhatsApp: " + (promo.whatsapp || CFG.DEFAULT_WHATSAPP),
      "Instagram: " + (promo.instagramUrl || CFG.DEFAULT_INSTAGRAM_URL),
      "Tombol CTA: " + (promo.ctaUrl || "(tidak ada)"),
      "Auto siaran harian: " + (promo.autoBroadcastEnabled ? ("ON (" + (promo.autoBroadcastTime || "12:00") + " WIB)") : "OFF") + (promo.autoBroadcastLastDate ? " • terakhir: " + promo.autoBroadcastLastDate : ""),
      "",
      "Pilih tombol di bawah, atau ketik /promosi <teks>."
    ].join("\n"), promoMenuKeyboard(promo));
    return;
  }
  var lower = args.toLowerCase();
  if (lower === "on" || lower === "off") {
    upsertPromo({ enabled: lower === "on" });
    handlePromosi(ctx, "", null);
    return;
  }
  if (lower === "broadcast") { broadcastPromoNow(ctx, null, messageId); return; }
  if (lower === "auto on" || lower === "auto off") {
    upsertPromo({ autoBroadcastEnabled: lower === "auto on" });
    if (lower === "auto on") { try { ensureDailyTriggerTime_(promo.autoBroadcastTime || "12:00"); } catch (e) { Logger.log("ensureDailyTriggerTime_: " + e); } }
    handlePromosi(ctx, "", null);
    return;
  }
  if (lower.indexOf("time ") === 0 || lower.indexOf("jam ") === 0) {
    var tm = /^([01]\d|2[0-3]):([0-5]\d)$/.exec(args.replace(/^(time|jam)\s+/i, "").trim());
    if (!tm) { send(ctx, "Format jam tidak valid. Contoh: /promosi time 12:00 (WIB)."); return; }
    var jamBaru = tm[1] + ":" + tm[2];
    upsertPromo({ autoBroadcastTime: jamBaru });
    try { ensureDailyTriggerTime_(jamBaru); } catch (e) { Logger.log("ensureDailyTriggerTime_: " + e); }
    handlePromosi(ctx, "", null);
    return;
  }
  if (lower.indexOf("url ") === 0) {
    var rawUrl = args.slice(4).trim();
    var ctaUrl = rawUrl === "-" ? null : rawUrl;
    if (ctaUrl && !isTelegramSafeUrl(ctaUrl)) { send(ctx, "URL harus publik http/https (bukan localhost). Kirim '-' untuk reset."); return; }
    upsertPromo({ ctaUrl: ctaUrl });
    handlePromosi(ctx, "", null);
    return;
  }
  if (lower.indexOf("wa ") === 0 || lower.indexOf("whatsapp ") === 0) {
    var rawWa = args.replace(/^(wa|whatsapp)\s+/i, "").trim();
    var digits = rawWa.replace(/\D/g, "");
    var normalized = normalizeWhatsapp(digits);
    if (!normalized || digits.length < 9 || digits.length > 15) { send(ctx, "Nomor WhatsApp tidak valid. Contoh: 083186076296"); return; }
    upsertPromo({ whatsapp: normalized });
    handlePromosi(ctx, "", null);
    return;
  }
  if (lower.indexOf("ig ") === 0 || lower.indexOf("instagram ") === 0) {
    var rawIg = args.replace(/^(ig|instagram)\s+/i, "").trim();
    if (!isTelegramSafeUrl(rawIg)) { send(ctx, "URL Instagram harus publik http/https."); return; }
    upsertPromo({ instagramUrl: rawIg });
    handlePromosi(ctx, "", null);
    return;
  }
  if (args.length < 10 || args.length > 3000) { send(ctx, "Pesan promosi harus 10-3000 karakter."); return; }
  upsertPromo({ message: args });
  send(ctx, "✅ Pesan promosi /start diperbarui.", { reply_markup: menuKeyboard() });
}