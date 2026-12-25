// Command & callback handlers

function handleLeads(ctx, args) {
  send(ctx, leadsText(args || ["5"]), { reply_markup: backKeyboard(false) });
}
function handleTestimonials(ctx, args) {
  send(ctx, testimonialsText(args || ["5"]), { reply_markup: backKeyboard(false) });
}
function handleReviews(ctx) {
  send(ctx, reviewsText(), { reply_markup: backKeyboard(false) });
}

function handleRequest(ctx, text) {
  var rest = String(text || "").replace(/^\/request\s*/i, "").trim();
  var parts = rest.split("|");
  var clientName = String(parts[0] || "").trim();
  var contact = parts.slice(1).join("|").trim();
  if (!clientName || !contact) {
    send(ctx, "Format: /request Nama Klien | Kontak (WA/IG/Telegram)");
    return;
  }
  var created = createReviewRequest(clientName, contact);
  if (!created.ok) { send(ctx, "Gagal membuat permintaan review: " + created.error); return; }
  var row = created.row || {};
  setPendingReview(ctx.chatId, row.id);
  var link = siteUrlForTelegram("/tugaskawan/review/" + row.token) || (CFG.SITE_URL + "/tugaskawan/review/" + row.token);
  send(ctx, [
    "✅ Permintaan review untuk " + clientName + " dibuat.",
    "Tautan: " + link,
    "",
    "Kirim tautan ini ke klien, atau balas pesan bot ini dengan foto + caption review untuk langsung menyimpannya."
  ].join("\n"), { reply_markup: backKeyboard(false) });
}

function handlePhotoReview(msg, ctx) {
  var reviewId = getPendingReview(ctx.chatId);
  if (!reviewId) return false;
  var caption = String(msg.caption || "").trim();
  if (caption.length < 10) {
    send(ctx, "Caption review minimal 10 karakter. Kirim ulang foto dengan caption berisi review.");
    return true;
  }
  var request = getReviewRequest(reviewId);
  if (!request) {
    clearPendingReview(ctx.chatId);
    send(ctx, "Permintaan review tidak ditemukan.");
    return true;
  }
  if (request.status === "REPLIED") {
    clearPendingReview(ctx.chatId);
    send(ctx, "Review untuk permintaan ini sudah diterima.");
    return true;
  }
  var photos = msg.photo || [];
  var fileId = photos[photos.length - 1] && photos[photos.length - 1].file_id;
  if (!fileId) { send(ctx, "Foto tidak terbaca."); return true; }
  var fileInfo = tgGetFile(fileId);
  if (!fileInfo.ok || !fileInfo.result || !fileInfo.result.file_path) { send(ctx, "Gagal mengambil file Telegram."); return true; }

  var fileUrl = "https://api.telegram.org/file/bot" + CFG.TOKEN + "/" + fileInfo.result.file_path;
  var download = UrlFetchApp.fetch(fileUrl, { muteHttpExceptions: true });
  if (download.getResponseCode() >= 300) { send(ctx, "Gagal mengunduh foto dari Telegram."); return true; }
  var blob = download.getBlob().setName("review.jpg").setContentTypeFromExtension();
  if (!blob.getContentType()) blob.setContentType("image/jpeg");

  sbEnsureBucket(CFG.BUCKET);
  var path = "telegram/" + Utilities.formatDate(new Date(), "UTC", "yyyyMMdd-HHmmss") + "-" + Utilities.getUuid().slice(0, 8) + ".jpg";
  var upload = sbStorageUpload(CFG.BUCKET, path, blob, false);
  if (!upload.ok) { send(ctx, "Gagal mengunggah foto: " + upload.error); return true; }

  var ins = insertTestimonial({
    clientName: request.clientName,
    content: caption.slice(0, 2000),
    rating: 5,
    photoUrl: upload.publicUrl,
    published: true,
    source: "telegram"
  });
  if (!ins.ok) { send(ctx, "Gagal menyimpan testimoni: " + ins.error); return true; }

  markReviewRequestReplied(reviewId);
  clearPendingReview(ctx.chatId);
  send(ctx, "⭐ Testimoni + foto berhasil disimpan dan ditayangkan di website.");
  return true;
}

function handlePendingAction(ctx, text) {
  var action = getPendingAction(ctx.key);
  if (!action) return false;
  var t = String(text || "").trim();

  if (action.type === "broadcast_edit") {
    var state = action.state || {};
    if (action.field === "title") {
      if (t.length < 2 || t.length > 80) { send(ctx, "Judul harus 2-80 karakter. Coba lagi atau ❌ Batal.", { reply_markup: backKeyboard(true) }); return true; }
      state.title = t;
    } else if (action.field === "message") {
      if (t.length < 10 || t.length > 3000) { send(ctx, "Pesan harus 10-3000 karakter. Coba lagi atau ❌ Batal.", { reply_markup: backKeyboard(true) }); return true; }
      state.message = t;
    } else if (action.field === "ctaUrl") {
      var cta = t === "-" ? null : t;
      if (cta && !isTelegramSafeUrl(cta)) { send(ctx, "URL harus publik http/https (bukan localhost), atau '-' untuk reset.", { reply_markup: backKeyboard(true) }); return true; }
      state.ctaUrl = cta;
    } else if (action.field === "targetChatId") {
      if (!/^-?\d{5,20}$/.test(t)) { send(ctx, "Chat/Group ID harus angka 5-20 digit (contoh: -1001234567890).", { reply_markup: backKeyboard(true) }); return true; }
      state.targetChatId = t;
      if (state.scope === "topic" && !state.targetThreadId) {
        setPendingAction(ctx.key, { type: "broadcast_edit", state: state, field: "targetThreadId" });
        send(ctx, "🧵 Sekarang kirim Topic ID topik grup tujuan (angka positif):", { reply_markup: backKeyboard(true) });
        return true;
      }
    } else if (action.field === "targetThreadId") {
      if (!/^\d{1,10}$/.test(t)) { send(ctx, "Topic ID harus angka positif.", { reply_markup: backKeyboard(true) }); return true; }
      state.targetThreadId = Number(t);
    }
    setPendingAction(ctx.key, { type: "broadcast_edit", state: state, field: null });
    showScreen(ctx, null, broadcastEditorText(state), broadcastEditorKeyboard(state));
    return true;
  }

  clearPendingAction(ctx.key);

  if (action.type === "promo_text") {
    if (t.length < 10 || t.length > 3000) { send(ctx, "Pesan promosi harus 10-3000 karakter.", { reply_markup: backKeyboard(true) }); return true; }
    upsertPromo({ message: t }); handlePromosi(ctx, "", null); return true;
  }
  if (action.type === "promo_url") {
    var ctaUrl = t === "-" ? null : t;
    if (ctaUrl && !isTelegramSafeUrl(ctaUrl)) { send(ctx, "URL harus publik http/https, atau '-' untuk reset.", { reply_markup: backKeyboard(true) }); return true; }
    upsertPromo({ ctaUrl: ctaUrl }); handlePromosi(ctx, "", null); return true;
  }
  if (action.type === "promo_wa") {
    var digits = t.replace(/\D/g, "");
    var normalized = normalizeWhatsapp(digits);
    if (!normalized || digits.length < 9 || digits.length > 15) { send(ctx, "Nomor WhatsApp tidak valid. Contoh: 083186076296", { reply_markup: backKeyboard(true) }); return true; }
    upsertPromo({ whatsapp: normalized }); handlePromosi(ctx, "", null); return true;
  }
  if (action.type === "promo_ig") {
    if (!isTelegramSafeUrl(t)) { send(ctx, "URL Instagram harus publik http/https.", { reply_markup: backKeyboard(true) }); return true; }
    upsertPromo({ instagramUrl: t }); handlePromosi(ctx, "", null); return true;
  }
  if (action.type === "promo_auto_time") {
    var m = /^([01]\d|2[0-3]):([0-5]\d)$/.exec(String(t || "").trim());
    if (!m) { send(ctx, "Format jam tidak valid. Contoh: 12:00 (WIB, format 24 jam).", { reply_markup: backKeyboard(true) }); return true; }
    var hhmm = m[1] + ":" + m[2];
    upsertPromo({ autoBroadcastTime: hhmm });
    try { ensureDailyTriggerTime_(hhmm); } catch (e) { Logger.log("ensureDailyTriggerTime_: " + e); }
    handlePromosi(ctx, "", null);
    return true;
  }
  if (action.type === "admin_add") {
    var r1 = addAdminChat(t); handleAdminList(ctx, null, r1.notice); return true;
  }
  if (action.type === "admin_remove") {
    var r2 = removeAdminChat(t); handleAdminList(ctx, null, r2.notice); return true;
  }
  if (action.type === "admin_edit") {
    var r3 = updateAdminChat(action.adminId, t); handleAdminList(ctx, null, r3.notice); return true;
  }
  if (action.type === "request") {
    handleRequest(ctx, "/request " + t); return true;
  }
  return false;
}

function cbThrottle_(key, sec) {
  try {
    var cache = CacheService.getScriptCache();
    var k = "cbt:" + String(key).slice(0, 180);
    if (cache.get(k)) return false;
    cache.put(k, "1", sec || 3);
    return true;
  } catch (e) { return true; }
}

function handleCallback(cq) {
  var chat = cq.message && cq.message.chat;
  if (!chat) return;
  var ctx = makeContext(chat, cq.from, cq.message && cq.message.message_thread_id);
  var messageId = cq.message && cq.message.message_id;
  var data = String(cq.data || "");
  try { registerSubscriber(ctx); } catch (e) { Logger.log("registerSubscriber cb: " + e); }

  var fast = (data === "x:close" || data === "x:cancel" || data === "m:home" || data === "c:chatid");
  if (!cbThrottle_(String(ctx.chatId) + ":" + String((cq.from && cq.from.id) || "0") + ":" + data + ":" + String(messageId || 0), fast ? 2 : 4)) {
    tgAnswerCallback(cq.id, "Tunggu sebentar...");
    return;
  }

  if (data === "c:chatid") { tgAnswerCallback(cq.id, ""); handleChatId(ctx, messageId); return; }

  var missing = cfgMissing();
  if (missing.length) {
    tgAnswerCallback(cq.id, "Config belum lengkap");
    send(ctx, configGuardMessage_());
    return;
  }

  var admin = isAdmin(ctx);
  if (!admin) {
    var probe = sbSelect("BotAdmin", "select=id,chatId,username&limit=3");
    if (!probe.ok) {
      tgAnswerCallback(cq.id, "DB error");
      send(ctx, "?? Gagal cek admin di database: " + probe.error + "\n\nPastikan SUPABASE_URL & SUPABASE_SERVICE_ROLE_KEY benar (pakai secret key sb_secret_..., bukan anon).");
      return;
    }
    tgAnswerCallback(cq.id, "Bukan admin");
    send(ctx, "?? Tombol admin tidak aktif untuk akun ini.\nChat ID: " + ctx.chatId + (ctx.from && ctx.from.username ? "\nUsername: @" + ctx.from.username : "") + "\n\nAdmin terdaftar di DB BotAdmin. Tambahkan chatId/username ini lewat web admin atau /adminadd.");
    return;
  }
  tgAnswerCallback(cq.id, "");

  if (data === "x:close" || data === "x:cancel") {
    clearPendingAction(ctx.key);
    if (data === "x:close") { tgDeleteMessage(ctx.chatId, messageId); return; }
    showScreen(ctx, messageId, "✅ Dibatalkan.", ik([[{ text: "🏠 Menu Utama", callback_data: "m:home" }]]));
    return;
  }

  if (data === "m:home") { handleMenu(ctx, messageId); return; }
  if (data === "p:home") { handlePromosi(ctx, "", messageId); return; }
  if (data === "p:preview") { handleStart(ctx); return; }
  if (data === "p:on" || data === "p:off") { upsertPromo({ enabled: data === "p:on" }); handlePromosi(ctx, "", null); return; }
  if (data === "p:broadcast_confirm") {
    var targets = getTargets("all");
    var privateCount = targets.filter(function (target) { return target.type === "private"; }).length;
    var groupCount = targets.filter(function (target) {
      return (target.type === "group" || target.type === "supergroup") && !target.threadId;
    }).length;
    var topicCount = targets.filter(function (target) { return !!target.threadId; }).length;
    showScreen(ctx, messageId, "📤 Kirim promo /start ke " + targets.length + " target?\n• Chat privat: " + privateCount + "\n• Grup biasa: " + groupCount + "\n• Topik grup: " + topicCount, ik([
      [{ text: "✅ Ya, Siarkan", callback_data: "p:broadcast" }, { text: "❌ Batal", callback_data: "p:home" }]
    ]));
    return;
  }
  if (data === "p:broadcast") { broadcastPromoNow(ctx, null, messageId); return; }
  if (data === "p:auto_toggle") {
    var promoNow = getPromo();
    var next = !promoNow.autoBroadcastEnabled;
    upsertPromo({ autoBroadcastEnabled: next });
    if (next) { try { ensureDailyTriggerTime_(promoNow.autoBroadcastTime || "12:00"); } catch (e) { Logger.log("ensureDailyTriggerTime_: " + e); } }
    showScreen(ctx, messageId, "⏰ Auto siaran harian " + (next ? "DIAKTIFKAN" : "DINONAKTIFKAN") + ".\nJam: " + (promoNow.autoBroadcastTime || "12:00") + " WIB — 1x sehari.", promoMenuKeyboard(getPromo()));
    return;
  }

  if (data === "b:home") { handleBroadcastHome(ctx, messageId); return; }
  if (data === "top:home") { handleTopicsHome(ctx, messageId); return; }

  if (data.indexOf("btopic:") === 0 || data.indexOf("bchat:") === 0) {
    var parts = data.split(":");
    var isTopic = parts[0] === "btopic";
    var state = { title: "", message: "", ctaUrl: null, scope: isTopic ? "topic" : "chat", targetChatId: parts[1] || null, targetThreadId: isTopic ? Number(parts[2]) || null : null };
    setPendingAction(ctx.key, { type: "broadcast_edit", state: state, field: "title" });
    showScreen(ctx, messageId, (isTopic ? "🧵 Topik" : "👥 Chat") + " " + parts.slice(1).join(":") + " dipilih.\n\nKirim judul broadcast:", backKeyboard(true));
    return;
  }
  if (data === "b:new") {
    var stateNew = { title: "", message: "", ctaUrl: null, scope: "all", targetChatId: null, targetThreadId: null };
    setPendingAction(ctx.key, { type: "broadcast_edit", state: stateNew, field: "title" });
    showScreen(ctx, messageId, "➕ Buat template broadcast baru.\n\nKirim judul (2-80 karakter):", backKeyboard(true));
    return;
  }
  if (data.indexOf("b:edit:") === 0) {
    var id = data.slice(7);
    var template = getBroadcast(id);
    if (!template) { handleBroadcastHome(ctx, messageId, "⚠️ Template tidak ditemukan."); return; }
    setPendingAction(ctx.key, { type: "broadcast_edit", state: { id: template.id, title: template.title, message: template.message, ctaUrl: template.ctaUrl, scope: template.scope, targetChatId: template.targetChatId, targetThreadId: template.targetThreadId }, field: null });
    showScreen(ctx, messageId, broadcastEditorText(getPendingAction(ctx.key).state), broadcastEditorKeyboard(getPendingAction(ctx.key).state));
    return;
  }
  if (data.indexOf("b:del:") === 0) {
    var del = deleteBroadcast(data.slice(6));
    handleBroadcastHome(ctx, messageId, del.ok ? "🗑 Template dihapus." : ("Gagal hapus: " + del.error));
    return;
  }
  if (data.indexOf("b:send_confirm:") === 0) {
    var template2 = getBroadcast(data.slice(15));
    if (!template2) { handleBroadcastHome(ctx, messageId, "⚠️ Template tidak ditemukan."); return; }
    var targets2 = getTargets(template2.scope, template2.targetChatId, template2.targetThreadId);
    showScreen(ctx, messageId, "📤 Kirim \"" + template2.title + "\" ke " + targets2.length + " target (" + template2.scope + ")?", ik([
      [{ text: "✅ Kirim Sekarang", callback_data: "b:send:" + template2.id }, { text: "❌ Batal", callback_data: "b:home" }]
    ]));
    return;
  }
  if (data.indexOf("b:send:") === 0) {
    var template3 = getBroadcast(data.slice(7));
    if (!template3) { handleBroadcastHome(ctx, messageId, "⚠️ Template tidak ditemukan."); return; }
    broadcastPromoNow(ctx, template3, messageId);
    return;
  }
  if (data === "b:scope_menu") {
    var cur = getPendingAction(ctx.key);
    if (!cur || cur.type !== "broadcast_edit") { handleBroadcastHome(ctx, messageId); return; }
    showScreen(ctx, messageId, "🎯 Pilih target broadcast:", ik([
      [{ text: "🌐 Semua chat, grup & topik", callback_data: "b:scope:all" }],
      [{ text: "💬 Hanya chat privat (DM)", callback_data: "b:scope:private" }, { text: "👥 Hanya grup biasa", callback_data: "b:scope:groups" }],
      [{ text: "🧵 Semua topik grup", callback_data: "b:scope:topics" }, { text: "🎯 Satu chat/group", callback_data: "b:scope:chat" }],
      [{ text: "🧵 Satu topik tertentu", callback_data: "b:scope:topic" }],
      [{ text: "↩️ Kembali ke Editor", callback_data: "b:editor" }]
    ]));
    return;
  }
  if (data.indexOf("b:scope:") === 0) {
    var cur2 = getPendingAction(ctx.key);
    if (!cur2 || cur2.type !== "broadcast_edit") { handleBroadcastHome(ctx, messageId); return; }
    var scope = data.slice(8);
    cur2.state.scope = scope;
    if (scope === "chat" || scope === "topic") {
      cur2.field = "targetChatId";
      setPendingAction(ctx.key, cur2);
      showScreen(ctx, messageId, "Kirim Chat/Group ID (contoh: -1001234567890):", backKeyboard(true));
      return;
    }
    cur2.state.targetChatId = null;
    cur2.state.targetThreadId = null;
    cur2.field = null;
    setPendingAction(ctx.key, cur2);
    showScreen(ctx, messageId, broadcastEditorText(cur2.state), broadcastEditorKeyboard(cur2.state));
    return;
  }
  if (data === "b:editor") {
    var cur3 = getPendingAction(ctx.key);
    if (!cur3 || cur3.type !== "broadcast_edit") { handleBroadcastHome(ctx, messageId); return; }
    showScreen(ctx, messageId, broadcastEditorText(cur3.state), broadcastEditorKeyboard(cur3.state));
    return;
  }
  if (data.indexOf("b:field:") === 0) {
    var cur4 = getPendingAction(ctx.key);
    if (!cur4 || cur4.type !== "broadcast_edit") { handleBroadcastHome(ctx, messageId); return; }
    var field = data.slice(8);
    var prompts = {
      title: "Kirim judul broadcast (2-80 karakter):",
      message: "Kirim isi pesan broadcast (10-3000 karakter):",
      ctaUrl: "Kirim URL tombol CTA publik (http/https), atau '-' untuk reset:",
      targetChatId: "Kirim Chat/Group ID (contoh: -1001234567890):",
      targetThreadId: "Kirim Topic ID (angka positif):"
    };
    if (!prompts[field]) return;
    cur4.field = field;
    setPendingAction(ctx.key, cur4);
    showScreen(ctx, messageId, prompts[field], backKeyboard(true));
    return;
  }
  if (data === "b:save" || data === "b:save_send") {
    var cur5 = getPendingAction(ctx.key);
    if (!cur5 || cur5.type !== "broadcast_edit") { handleBroadcastHome(ctx, messageId); return; }
    var saved = saveBroadcast(cur5.state);
    if (!saved.ok) { showScreen(ctx, messageId, "⚠️ " + saved.error, broadcastEditorKeyboard(cur5.state)); return; }
    clearPendingAction(ctx.key);
    if (data === "b:save_send") { broadcastPromoNow(ctx, saved.row, messageId); return; }
    handleBroadcastHome(ctx, messageId, "✅ Template \"" + saved.row.title + "\" tersimpan.");
    return;
  }

  if (data === "a:home") { handleAdminList(ctx, messageId); return; }
  if (data.indexOf("addu:") === 0) { handleAdminList(ctx, messageId, addAdminChat("@" + data.slice(5)).notice); return; }
  if (data.indexOf("edadm:") === 0) {
    var adminId = data.slice(6);
    setPendingAction(ctx.key, { type: "admin_edit", adminId: adminId });
    showScreen(ctx, messageId, "✏️ Kirim @username dan/atau Chat ID baru untuk admin ini.\nContoh: @jimmyyran 7870070178 | Admin utama\n(kosongkan username dengan '-' bila perlu)", backKeyboard(true));
    return;
  }
  if (data.indexOf("del:") === 0) { handleAdminList(ctx, messageId, removeAdminChat(data.slice(4)).notice); return; }

  if (data.indexOf("act:") === 0) {
    var kind = data.slice(4);
    var prompts2 = {
      promo_text: "✏️ Kirim teks promosi baru (10-3000 karakter):",
      promo_url: "🔗 Kirim URL tombol CTA publik (http/https), atau '-' untuk reset:",
      promo_wa: "📱 Kirim nomor WhatsApp admin, contoh: 083186076296",
      promo_ig: "📷 Kirim URL Instagram, contoh: " + CFG.DEFAULT_INSTAGRAM_URL,
      promo_auto_time: "🕛 Kirim jam auto-siaran harian (WIB, format 24 jam). Contoh: 12:00",
      admin_add: "➕ Kirim @username atau Chat ID admin baru, contoh: @jimmyyran",
      admin_remove: "➖ Kirim Chat ID atau @username admin yang ingin dihapus:",
      request: "📝 Kirim: Nama Klien | Kontak (WA/IG/Telegram)"
    };
    if (!prompts2[kind]) return;
    setPendingAction(ctx.key, { type: kind });
    showScreen(ctx, messageId, prompts2[kind], backKeyboard(true));
    return;
  }

  if (data === "l:home") { handleLeads(ctx, ["5"]); return; }
  if (data === "t:home") { handleTestimonials(ctx, ["5"]); return; }
  if (data === "r:home") { handleReviews(ctx); return; }
}
