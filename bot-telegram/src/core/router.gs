// Router update Telegram: pesan, callback, dan perubahan member bot.

function normalizeCmd(text) {
  return String(text || "").trim().toLowerCase().replace(/@[\w_]+$/, "");
}

function configGuardMessage_() {
  var missing = cfgMissing();
  if (!missing.length) return "";
  return "⚠️ Konfigurasi bot belum lengkap: " + missing.join(", ") +
    ".\n\nIsi Script Properties lalu jalankan setupDiagnose().";
}

function handleMyChatMember_(member) {
  var mchat = member && member.chat;
  if (!mchat || !mchat.id) return;
  var status = member.new_chat_member && member.new_chat_member.status;
  var mctx = makeContext(mchat, member.from, null);
  if (["member", "administrator", "creator"].indexOf(status) !== -1) {
    try {
      registerSubscriber(mctx);
    } catch (e) {
      Logger.log("my_chat_member register: " + e);
    }
  } else if (["left", "kicked"].indexOf(status) !== -1) {
    try {
      removeSubscriberChat(mchat.id);
    } catch (e2) {}
  }
}

function routeMenuCommand_(ctx, text, cmd, admin, isPrivate) {
  if (!admin) {
    if (isPrivate) handleStart(ctx);
    return;
  }
  if (text === "🏠 Menu" || cmd === "/menu" || cmd === "/admin" ||
      cmd === "/help") {
    handleMenu(ctx, null);
    return;
  }
  if (text === "📣 Promosi" || cmd === "/promosi") {
    handlePromosi(ctx, "", null);
    return;
  }
  if (text === "📢 Siaran" || cmd === "/siaran" || cmd === "/broadcast") {
    handleBroadcastHome(ctx, null, "");
    return;
  }
  if (text === "👤 Admin" || cmd === "/admins" ||
      cmd.indexOf("/admins ") === 0) {
    handleAdminList(ctx, null, "");
    return;
  }
  if (text === "🧵 Topik" || cmd === "/topik" || cmd === "/topics") {
    handleTopicsHome(ctx, null);
    return;
  }
  if (text === "📩 Lead" || cmd === "/leads" || cmd === "/lead") {
    handleLeads(ctx, ["5"]);
    return;
  }
  if (text === "📝 Review" || cmd === "/reviews" || cmd === "/review") {
    handleReviews(ctx);
    return;
  }
  if (text === "⭐ Testimoni" || cmd === "/testimoni") {
    handleTestimonials(ctx, ["5"]);
    return;
  }
  if (cmd === "/batal" || cmd === "/cancel") {
    clearPendingAction(ctx.key);
    clearPendingReview(ctx.chatId);
    send(ctx, "✅ Dibatalkan.", { reply_markup: backKeyboard(false) });
    return;
  }
  if (handlePendingAction(ctx, text)) return;
}

function routeAdminCommand_(ctx, text, cmd, isPrivate) {
  if (cmd.indexOf("/adminadd") === 0) {
    var addRaw = text.slice(text.indexOf(" ") + 1);
    handleAdminList(ctx, null, addAdminChat(addRaw).notice);
    return;
  }
  if (cmd.indexOf("/adminremove") === 0) {
    var rmRaw = text.slice(text.indexOf(" ") + 1);
    handleAdminList(ctx, null, removeAdminChat(rmRaw).notice);
    return;
  }
  if (cmd === "/promosi" || cmd.indexOf("/promosi ") === 0) {
    handlePromosi(ctx, text.replace(/^\/promosi(@\w+)?\s*/i, ""), null);
    return;
  }
  if (cmd === "/broadcast" || cmd.indexOf("/broadcast ") === 0) {
    var arg = text.replace(/^\/broadcast(@\w+)?\s*/i, "")
      .trim()
      .split(/\s+/);
    if (arg[0] === "send" && arg[1]) {
      var tpl = getBroadcast(arg[1]);
      if (!tpl) {
        send(ctx, "Template broadcast tidak ditemukan.");
        return;
      }
      broadcastPromoNow(ctx, tpl, null);
      return;
    }
    handleBroadcastHome(ctx, null, "");
    return;
  }
  if (cmd === "/siaran" || cmd.indexOf("/siaran ") === 0) {
    handleBroadcastHome(ctx, null, "");
    return;
  }
  if (cmd.indexOf("/leads") === 0 || cmd.indexOf("/lead") === 0) {
    var leadArgs = text.replace(/^\/leads?(@\w+)?\s*/i, "")
      .trim()
      .split(/\s+/)
      .filter(Boolean);
    handleLeads(ctx, leadArgs);
    return;
  }
  if (cmd.indexOf("/reviews") === 0 || cmd.indexOf("/review") === 0) {
    handleReviews(ctx);
    return;
  }
  if (cmd.indexOf("/request") === 0) {
    handleRequest(ctx, text);
    return;
  }
  if (cmd.indexOf("/testimoni") === 0) {
    var testiArgs = text.replace(/^\/testimoni(@\w+)?\s*/i, "")
      .trim()
      .split(/\s+/)
      .filter(Boolean);
    handleTestimonials(ctx, testiArgs);
    return;
  }
  if (cmd === "/help") {
    handleStart(ctx);
    return;
  }
  send(
    ctx,
    "Perintah tidak dikenal. Ketik /menu untuk membuka panel admin.",
    { reply_markup: backKeyboard(false) }
  );
}

function handleUpdate(update) {
  if (!update) return;

  if (update.callback_query) {
    handleCallback(update.callback_query);
    return;
  }
  if (update.my_chat_member) {
    handleMyChatMember_(update.my_chat_member);
    return;
  }

  var msg = update.message || update.edited_message || update.channel_post;
  if (!msg || !msg.chat) return;
  var ctx = makeContext(msg.chat, msg.from, msg.message_thread_id);
  var text = String(msg.text || msg.caption || "").trim();
  var cmd = normalizeCmd(text);

  if (cmd === "/start" || text.indexOf("/start ") === 0) {
    registerSubscriber(ctx);
    handleStart(ctx);
    return;
  }
  if (cmd === "/chatid" || cmd === "/id" ||
      text.indexOf("/chatid ") === 0) {
    registerSubscriber(ctx);
    handleChatId(ctx);
    return;
  }
  if (cmd === "/role" || cmd === "/cekdrole") {
    registerSubscriber(ctx);
    handleRole(ctx);
    return;
  }

  try {
    registerSubscriber(ctx);
  } catch (e) {
    Logger.log("registerSubscriber: " + e);
  }

  var admin = isAdmin(ctx);
  var isPrivate = msg.chat && msg.chat.type === "private";

  if (msg.photo && msg.photo.length && admin) {
    if (handlePhotoReview(msg, ctx)) return;
  }
  if (!text) return;

  if (text === "💬 Konsultasi" || cmd === "/konsultasi") {
    handlePublicStart(ctx);
    return;
  }
  if (text === "🆔 Chat ID" || text === "🆔 Chat ID Saya") {
    handleChatId(ctx);
    return;
  }

  var isPlainText = text.charAt(0) !== "/";
  var isMenuCommand =
    cmd === "/help" || cmd === "/menu" || cmd === "/admin" ||
    cmd === "/admins" || cmd.indexOf("/admins ") === 0 ||
    cmd === "/batal" || cmd === "/cancel" ||
    cmd === "/siaran" || cmd === "/broadcast" || isPlainText;

  if (isMenuCommand) {
    routeMenuCommand_(ctx, text, cmd, admin, isPrivate);
    return;
  }

  if (!admin) {
    if (!isPrivate) return;
    send(
      ctx,
      "Kirim /start untuk info layanan " + CFG.SHORT_BRAND +
        ", atau klik tombol di bawah.",
      { reply_markup: publicPromoKeyboard(getPromo()) }
    );
    return;
  }

  routeAdminCommand_(ctx, text, cmd, isPrivate);
}
