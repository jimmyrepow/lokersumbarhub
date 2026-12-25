// Handler umum: /start, menu admin, dan /chatid.

function handlePublicStart(ctx) {
  var promo = getPromo();
  var isPrivate = isPrivateChat_(ctx);
  var text = promo.enabled === false
    ? "Halo! 👋 Untuk konsultasi & pemesanan, silakan buka tautan di bawah."
    : promo.message;
  send(ctx, text, { reply_markup: publicPromoKeyboard(promo) });
  if (isPrivate) {
    tgSendMessage(
      ctx.chatId,
      "Pilih tombol di bawah untuk mulai.",
      { reply_markup: replyPublic() }
    );
  }
}

function handleStart(ctx) {
  // Cek role: admin bot langsung mendapat menu admin, pengguna biasa mendapat promo.
  if (isPrivateChat_(ctx) && isAdmin(ctx)) {
    handleMenu(ctx, null);
    return;
  }
  handlePublicStart(ctx);
}

function handleRole(ctx) {
  var role = getUserRole(ctx);
  var userId = (ctx.from && ctx.from.id) ? String(ctx.from.id) : "-";
  var username = ctx.from && ctx.from.username ? "@" + ctx.from.username : "-";
  var lines = [
    "👤 Role: " + role,
    "🆔 User ID: " + userId,
    "🔗 Username: " + username,
    "💬 Chat ID: " + ctx.chatId,
    "",
    role === "admin"
      ? "✅ Anda admin bot. Ketik /menu untuk membuka panel admin."
      : "ℹ️ Anda pengguna biasa. Menu admin hanya untuk admin bot."
  ];
  send(ctx, lines.join("\n"), role === "admin" ? { reply_markup: replyAdmin() } : undefined);
}

function handleMenu(ctx, messageId) {
  var isPrivate = ctx.chat && ctx.chat.type === "private";
  if (isPrivate) {
    try {
      var cache = CacheService.getScriptCache();
      var k = "rk:" + String(ctx.chatId);
      if (!cache.get(k)) {
        tgSendMessage(
          ctx.chatId,
          "✅ Mode admin aktif.",
          { reply_markup: replyAdmin() }
        );
        cache.put(k, "1", 21600);
      }
    } catch (e) {}
  }
  var body = "🏠 Menu Admin Bot " + CFG.SHORT_BRAND +
    "\n\nPilih aksi di bawah. Balasan akan mengikuti chat/topik ini.";
  showScreen(ctx, messageId, body, menuKeyboard());
}

function handleChatId(ctx, messageId) {
  var admin = isAdmin(ctx);
  var topicLine = ctx.isTopic
    ? "🧵 Topic ID: " + ctx.threadId
    : "🧵 Topic: (bukan topik / chat biasa)";
  var lines = [
    "👤 Role: " + (admin ? "admin" : "user"),
    "🆔 Chat ID: " + ctx.chatId,
    ctx.chat && ctx.chat.title ? "👥 Group: " + ctx.chat.title : "",
    topicLine,
    ctx.from && ctx.from.username
      ? "🔗 Username: @" + ctx.from.username
      : "",
    "",
    admin
      ? "✅ Akun ini terdaftar sebagai admin bot."
      : "ℹ️ Akun ini pengguna biasa. Berikan Chat ID / Topic ID ini ke admin untuk pengaturan broadcast."
  ].filter(Boolean);
  var kb = admin
    ? backKeyboard(false)
    : ik([[{ text: "🆔 Chat ID Saya", callback_data: "c:chatid" }]]);
  showScreen(ctx, messageId, lines.join("\n"), kb);
}
