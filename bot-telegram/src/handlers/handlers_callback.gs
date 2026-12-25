// Handler callback query (tombol inline) dan throttle klik.

function cbThrottle_(key, sec) {
  try {
    var cache = CacheService.getScriptCache();
    var k = "cbt:" + String(key).slice(0, 180);
    if (cache.get(k)) return false;
    cache.put(k, "1", sec || 3);
    return true;
  } catch (e) {
    return true;
  }
}

function rejectNonAdminCallback_(cq, ctx) {
  var probe = sbSelect("BotAdmin", "select=id,chatId,username&limit=3");
  if (!probe.ok) {
    tgAnswerCallback(cq.id, "DB error");
    send(
      ctx,
      "?? Gagal cek admin di database: " + probe.error +
        "\n\nPastikan SUPABASE_URL & SUPABASE_SERVICE_ROLE_KEY benar " +
        "(pakai secret key sb_secret_..., bukan anon)."
    );
    return;
  }
  tgAnswerCallback(cq.id, "Bukan admin");
  var username = ctx.from && ctx.from.username
    ? "\nUsername: @" + ctx.from.username
    : "";
  send(
    ctx,
    "?? Tombol admin tidak aktif untuk akun ini.\nChat ID: " + ctx.chatId +
      username +
      "\n\nAdmin terdaftar di DB BotAdmin. Tambahkan chatId/username ini " +
      "lewat web admin atau /adminadd."
  );
}

function handlePromoCallback_(ctx, messageId, data) {
  if (data === "p:home") {
    handlePromosi(ctx, "", messageId);
    return true;
  }
  if (data === "p:preview") {
    handlePublicStart(ctx);
    return true;
  }
  if (data === "p:on" || data === "p:off") {
    upsertPromo({ enabled: data === "p:on" });
    handlePromosi(ctx, "", null);
    return true;
  }
  if (data === "p:broadcast_confirm") {
    var targets = getTargets("all");
    var privateCount = targets.filter(function (t) {
      return t.type === "private";
    }).length;
    var groupCount = targets.filter(function (t) {
      return (t.type === "group" || t.type === "supergroup") && !t.threadId;
    }).length;
    var topicCount = targets.filter(function (t) {
      return !!t.threadId;
    }).length;
    var body = "📤 Kirim promo /start ke " + targets.length + " target?" +
      "\n• Chat privat: " + privateCount +
      "\n• Grup biasa: " + groupCount +
      "\n• Topik grup: " + topicCount;
    showScreen(ctx, messageId, body, ik([
      [
        { text: "✅ Ya, Siarkan", callback_data: "p:broadcast" },
        { text: "❌ Batal", callback_data: "p:home" }
      ]
    ]));
    return true;
  }
  if (data === "p:broadcast") {
    broadcastPromoNow(ctx, null, messageId);
    return true;
  }
  if (data === "p:auto_toggle") {
    var promoNow = getPromo();
    var next = !promoNow.autoBroadcastEnabled;
    upsertPromo({ autoBroadcastEnabled: next });
    if (next) {
      try {
        ensureDailyTriggerTime_(promoNow.autoBroadcastTime || "12:00");
      } catch (e) {
        Logger.log("ensureDailyTriggerTime_: " + e);
      }
    }
    var status = next ? "DIAKTIFKAN" : "DINONAKTIFKAN";
    showScreen(
      ctx,
      messageId,
      "⏰ Auto siaran harian " + status + ".\nJam: " +
        (promoNow.autoBroadcastTime || "12:00") + " WIB — 1x sehari.",
      promoMenuKeyboard(getPromo())
    );
    return true;
  }
  return false;
}

function showScopeMenu_(ctx, messageId) {
  showScreen(ctx, messageId, "🎯 Pilih target broadcast:", ik([
    [{ text: "🌐 Semua chat, grup & topik", callback_data: "b:scope:all" }],
    [
      { text: "💬 Hanya chat privat (DM)", callback_data: "b:scope:private" },
      { text: "👥 Hanya grup biasa", callback_data: "b:scope:groups" }
    ],
    [
      { text: "🧵 Semua topik grup", callback_data: "b:scope:topics" },
      { text: "🎯 Satu chat/group", callback_data: "b:scope:chat" }
    ],
    [{ text: "🧵 Satu topik tertentu", callback_data: "b:scope:topic" }],
    [{ text: "↩️ Kembali ke Editor", callback_data: "b:editor" }]
  ]));
}

function handleBroadcastCallback_(ctx, messageId, data) {
  if (data === "b:home") {
    handleBroadcastHome(ctx, messageId);
    return true;
  }
  if (data === "top:home") {
    handleTopicsHome(ctx, messageId);
    return true;
  }
  if (data.indexOf("btopic:") === 0 || data.indexOf("bchat:") === 0) {
    var parts = data.split(":");
    var isTopic = parts[0] === "btopic";
    var state = {
      title: "",
      message: "",
      ctaUrl: null,
      scope: isTopic ? "topic" : "chat",
      targetChatId: parts[1] || null,
      targetThreadId: isTopic ? Number(parts[2]) || null : null
    };
    setPendingAction(ctx.key, {
      type: "broadcast_edit",
      state: state,
      field: "title"
    });
    var typeLabel = isTopic ? "🧵 Topik" : "👥 Chat";
    var idLabel = parts.slice(1).join(":");
    showScreen(
      ctx,
      messageId,
      typeLabel + " " + idLabel +
        " dipilih.\n\nKirim judul broadcast:",
      backKeyboard(true)
    );
    return true;
  }
  if (data === "b:new") {
    var stateNew = {
      title: "",
      message: "",
      ctaUrl: null,
      scope: "all",
      targetChatId: null,
      targetThreadId: null
    };
    setPendingAction(ctx.key, {
      type: "broadcast_edit",
      state: stateNew,
      field: "title"
    });
    showScreen(
      ctx,
      messageId,
      "➕ Buat template broadcast baru.\n\nKirim judul (2-80 karakter):",
      backKeyboard(true)
    );
    return true;
  }
  if (data.indexOf("b:edit:") === 0) {
    var id = data.slice(7);
    var template = getBroadcast(id);
    if (!template) {
      handleBroadcastHome(ctx, messageId, "⚠️ Template tidak ditemukan.");
      return true;
    }
    var editState = {
      id: template.id,
      title: template.title,
      message: template.message,
      ctaUrl: template.ctaUrl,
      scope: template.scope,
      targetChatId: template.targetChatId,
      targetThreadId: template.targetThreadId
    };
    setPendingAction(ctx.key, {
      type: "broadcast_edit",
      state: editState,
      field: null
    });
    showScreen(
      ctx,
      messageId,
      broadcastEditorText(editState),
      broadcastEditorKeyboard(editState)
    );
    return true;
  }
  if (data.indexOf("b:del:") === 0) {
    var del = deleteBroadcast(data.slice(6));
    handleBroadcastHome(
      ctx,
      messageId,
      del.ok ? "🗑 Template dihapus." : ("Gagal hapus: " + del.error)
    );
    return true;
  }
  if (data.indexOf("b:send_confirm:") === 0) {
    var template2 = getBroadcast(data.slice(15));
    if (!template2) {
      handleBroadcastHome(ctx, messageId, "⚠️ Template tidak ditemukan.");
      return true;
    }
    var targets2 = getTargets(
      template2.scope,
      template2.targetChatId,
      template2.targetThreadId
    );
    var confirmText = "📤 Kirim \"" + template2.title + "\" ke " +
      targets2.length + " target (" + template2.scope + ")?";
    showScreen(ctx, messageId, confirmText, ik([
      [
        {
          text: "✅ Kirim Sekarang",
          callback_data: "b:send:" + template2.id
        },
        { text: "❌ Batal", callback_data: "b:home" }
      ]
    ]));
    return true;
  }
  if (data.indexOf("b:send:") === 0) {
    var template3 = getBroadcast(data.slice(7));
    if (!template3) {
      handleBroadcastHome(ctx, messageId, "⚠️ Template tidak ditemukan.");
      return true;
    }
    broadcastPromoNow(ctx, template3, messageId);
    return true;
  }
  return false;
}

function handleBroadcastEditorCallback_(ctx, messageId, data) {
  if (data === "b:scope_menu") {
    var cur = getPendingAction(ctx.key);
    if (!cur || cur.type !== "broadcast_edit") {
      handleBroadcastHome(ctx, messageId);
      return true;
    }
    showScopeMenu_(ctx, messageId);
    return true;
  }
  if (data.indexOf("b:scope:") === 0) {
    var cur2 = getPendingAction(ctx.key);
    if (!cur2 || cur2.type !== "broadcast_edit") {
      handleBroadcastHome(ctx, messageId);
      return true;
    }
    var scope = data.slice(8);
    cur2.state.scope = scope;
    if (scope === "chat" || scope === "topic") {
      cur2.field = "targetChatId";
      setPendingAction(ctx.key, cur2);
      showScreen(
        ctx,
        messageId,
        "Kirim Chat/Group ID (contoh: -1001234567890):",
        backKeyboard(true)
      );
      return true;
    }
    cur2.state.targetChatId = null;
    cur2.state.targetThreadId = null;
    cur2.field = null;
    setPendingAction(ctx.key, cur2);
    showScreen(
      ctx,
      messageId,
      broadcastEditorText(cur2.state),
      broadcastEditorKeyboard(cur2.state)
    );
    return true;
  }
  if (data === "b:editor") {
    var cur3 = getPendingAction(ctx.key);
    if (!cur3 || cur3.type !== "broadcast_edit") {
      handleBroadcastHome(ctx, messageId);
      return true;
    }
    showScreen(
      ctx,
      messageId,
      broadcastEditorText(cur3.state),
      broadcastEditorKeyboard(cur3.state)
    );
    return true;
  }
  if (data.indexOf("b:field:") === 0) {
    var cur4 = getPendingAction(ctx.key);
    if (!cur4 || cur4.type !== "broadcast_edit") {
      handleBroadcastHome(ctx, messageId);
      return true;
    }
    var field = data.slice(8);
    var prompts = {
      title: "Kirim judul broadcast (2-80 karakter):",
      message: "Kirim isi pesan broadcast (10-3000 karakter):",
      ctaUrl: "Kirim URL tombol CTA publik (http/https), atau '-' untuk reset:",
      targetChatId: "Kirim Chat/Group ID (contoh: -1001234567890):",
      targetThreadId: "Kirim Topic ID (angka positif):"
    };
    if (!prompts[field]) return true;
    cur4.field = field;
    setPendingAction(ctx.key, cur4);
    showScreen(ctx, messageId, prompts[field], backKeyboard(true));
    return true;
  }
  if (data === "b:save" || data === "b:save_send") {
    var cur5 = getPendingAction(ctx.key);
    if (!cur5 || cur5.type !== "broadcast_edit") {
      handleBroadcastHome(ctx, messageId);
      return true;
    }
    var saved = saveBroadcast(cur5.state);
    if (!saved.ok) {
      showScreen(
        ctx,
        messageId,
        "⚠️ " + saved.error,
        broadcastEditorKeyboard(cur5.state)
      );
      return true;
    }
    clearPendingAction(ctx.key);
    if (data === "b:save_send") {
      broadcastPromoNow(ctx, saved.row, messageId);
      return true;
    }
    handleBroadcastHome(
      ctx,
      messageId,
      "✅ Template \"" + saved.row.title + "\" tersimpan."
    );
    return true;
  }
  return false;
}

function handleAdminCallback_(ctx, messageId, data) {
  if (data === "a:home") {
    handleAdminList(ctx, messageId);
    return true;
  }
  if (data.indexOf("addu:") === 0) {
    var added = addAdminChat("@" + data.slice(5));
    handleAdminList(ctx, messageId, added.notice);
    return true;
  }
  if (data.indexOf("edadm:") === 0) {
    var adminId = data.slice(6);
    setPendingAction(ctx.key, { type: "admin_edit", adminId: adminId });
    showScreen(
      ctx,
      messageId,
      "✏️ Kirim @username dan/atau Chat ID baru untuk admin ini.\n" +
        "Contoh: @jimmyyran 7870070178 | Admin utama\n" +
        "(kosongkan username dengan '-' bila perlu)",
      backKeyboard(true)
    );
    return true;
  }
  if (data.indexOf("del:") === 0) {
    var removed = removeAdminChat(data.slice(4));
    handleAdminList(ctx, messageId, removed.notice);
    return true;
  }
  return false;
}

function handleActionCallback_(ctx, messageId, data) {
  if (data.indexOf("act:") !== 0) {
    if (data === "l:home") {
      handleLeads(ctx, ["5"]);
      return true;
    }
    if (data === "t:home") {
      handleTestimonials(ctx, ["5"]);
      return true;
    }
    if (data === "r:home") {
      handleReviews(ctx);
      return true;
    }
    return false;
  }
  var kind = data.slice(4);
  var prompts = {
    promo_text: "✏️ Kirim teks promosi baru (10-3000 karakter):",
    promo_url:
      "🔗 Kirim URL tombol CTA publik (http/https), atau '-' untuk reset:",
    promo_wa: "📱 Kirim nomor WhatsApp admin, contoh: 083186076296",
    promo_ig: "📷 Kirim URL Instagram, contoh: " + CFG.DEFAULT_INSTAGRAM_URL,
    promo_auto_time:
      "🕛 Kirim jam auto-siaran harian (WIB, format 24 jam). Contoh: 12:00",
    admin_add:
      "➕ Kirim @username atau Chat ID admin baru, contoh: @jimmyyran",
    admin_remove:
      "➖ Kirim Chat ID atau @username admin yang ingin dihapus:",
    request: "📝 Kirim: Nama Klien | Kontak (WA/IG/Telegram)"
  };
  if (!prompts[kind]) return true;
  setPendingAction(ctx.key, { type: kind });
  showScreen(ctx, messageId, prompts[kind], backKeyboard(true));
  return true;
}

function handleCallback(cq) {
  var chat = cq.message && cq.message.chat;
  if (!chat) return;
  var ctx = makeContext(
    chat,
    cq.from,
    cq.message && cq.message.message_thread_id
  );
  var messageId = cq.message && cq.message.message_id;
  var data = String(cq.data || "");
  try {
    registerSubscriber(ctx);
  } catch (e) {
    Logger.log("registerSubscriber cb: " + e);
  }

  var fast = data === "x:close" || data === "x:cancel" ||
    data === "m:home" || data === "c:chatid";
  var throttleKey = String(ctx.chatId) + ":" +
    String((cq.from && cq.from.id) || "0") + ":" + data + ":" +
    String(messageId || 0);
  if (!cbThrottle_(throttleKey, fast ? 2 : 4)) {
    tgAnswerCallback(cq.id, "Tunggu sebentar...");
    return;
  }

  if (data === "c:chatid") {
    tgAnswerCallback(cq.id, "");
    handleChatId(ctx, messageId);
    return;
  }

  var missing = cfgMissing();
  if (missing.length) {
    tgAnswerCallback(cq.id, "Config belum lengkap");
    send(ctx, configGuardMessage_());
    return;
  }

  if (!isAdmin(ctx)) {
    rejectNonAdminCallback_(cq, ctx);
    return;
  }
  tgAnswerCallback(cq.id, "");

  if (data === "x:close" || data === "x:cancel") {
    clearPendingAction(ctx.key);
    if (data === "x:close") {
      tgDeleteMessage(ctx.chatId, messageId);
      return;
    }
    showScreen(
      ctx,
      messageId,
      "✅ Dibatalkan.",
      ik([[{ text: "🏠 Menu Utama", callback_data: "m:home" }]])
    );
    return;
  }
  if (data === "m:home") {
    handleMenu(ctx, messageId);
    return;
  }
  if (handlePromoCallback_(ctx, messageId, data)) return;
  if (handleBroadcastCallback_(ctx, messageId, data)) return;
  if (handleBroadcastEditorCallback_(ctx, messageId, data)) return;
  if (handleAdminCallback_(ctx, messageId, data)) return;
  handleActionCallback_(ctx, messageId, data);
}
