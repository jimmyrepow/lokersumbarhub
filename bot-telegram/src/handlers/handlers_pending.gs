// Handler input teks dari state pending (editor broadcast, promo, admin).

function validTgErrorReply_(ctx, text) {
  send(ctx, text, { reply_markup: backKeyboard(true) });
}

function handleBroadcastFieldInput_(ctx, action, t) {
  var state = action.state || {};
  if (action.field === "title") {
    if (t.length < 2 || t.length > 80) {
      validTgErrorReply_(ctx, "Judul harus 2-80 karakter. Coba lagi atau ❌ Batal.");
      return true;
    }
    state.title = t;
  } else if (action.field === "message") {
    if (t.length < 10 || t.length > 3000) {
      validTgErrorReply_(
        ctx,
        "Pesan harus 10-3000 karakter. Coba lagi atau ❌ Batal."
      );
      return true;
    }
    state.message = t;
  } else if (action.field === "ctaUrl") {
    var cta = t === "-" ? null : t;
    if (cta && !isTelegramSafeUrl(cta)) {
      validTgErrorReply_(
        ctx,
        "URL harus publik http/https (bukan localhost), atau '-' untuk reset."
      );
      return true;
    }
    state.ctaUrl = cta;
  } else if (action.field === "targetChatId") {
    if (!/^-?\d{5,20}$/.test(t)) {
      validTgErrorReply_(
        ctx,
        "Chat/Group ID harus angka 5-20 digit (contoh: -1001234567890)."
      );
      return true;
    }
    state.targetChatId = t;
    if (state.scope === "topic" && !state.targetThreadId) {
      setPendingAction(ctx.key, {
        type: "broadcast_edit",
        state: state,
        field: "targetThreadId"
      });
      send(
        ctx,
        "🧵 Sekarang kirim Topic ID topik grup tujuan (angka positif):",
        { reply_markup: backKeyboard(true) }
      );
      return true;
    }
  } else if (action.field === "targetThreadId") {
    if (!/^\d{1,10}$/.test(t)) {
      validTgErrorReply_(ctx, "Topic ID harus angka positif.");
      return true;
    }
    state.targetThreadId = Number(t);
  }
  setPendingAction(ctx.key, {
    type: "broadcast_edit",
    state: state,
    field: null
  });
  showScreen(
    ctx,
    null,
    broadcastEditorText(state),
    broadcastEditorKeyboard(state)
  );
  return true;
}

function handlePromoAction_(ctx, action, t) {
  if (action.type === "promo_text") {
    if (t.length < 10 || t.length > 3000) {
      validTgErrorReply_(ctx, "Pesan promosi harus 10-3000 karakter.");
      return true;
    }
    upsertPromo({ message: t });
    handlePromosi(ctx, "", null);
    return true;
  }
  if (action.type === "promo_url") {
    var ctaUrl = t === "-" ? null : t;
    if (ctaUrl && !isTelegramSafeUrl(ctaUrl)) {
      validTgErrorReply_(
        ctx,
        "URL harus publik http/https, atau '-' untuk reset."
      );
      return true;
    }
    upsertPromo({ ctaUrl: ctaUrl });
    handlePromosi(ctx, "", null);
    return true;
  }
  if (action.type === "promo_wa") {
    var digits = t.replace(/\D/g, "");
    var normalized = normalizeWhatsapp(digits);
    if (!normalized || digits.length < 9 || digits.length > 15) {
      validTgErrorReply_(
        ctx,
        "Nomor WhatsApp tidak valid. Contoh: 083186076296"
      );
      return true;
    }
    upsertPromo({ whatsapp: normalized });
    handlePromosi(ctx, "", null);
    return true;
  }
  if (action.type === "promo_ig") {
    if (!isTelegramSafeUrl(t)) {
      validTgErrorReply_(ctx, "URL Instagram harus publik http/https.");
      return true;
    }
    upsertPromo({ instagramUrl: t });
    handlePromosi(ctx, "", null);
    return true;
  }
  if (action.type === "promo_auto_time") {
    var m = /^([01]\d|2[0-3]):([0-5]\d)$/.exec(String(t || "").trim());
    if (!m) {
      validTgErrorReply_(
        ctx,
        "Format jam tidak valid. Contoh: 12:00 (WIB, format 24 jam)."
      );
      return true;
    }
    var hhmm = m[1] + ":" + m[2];
    upsertPromo({ autoBroadcastTime: hhmm });
    try {
      ensureDailyTriggerTime_(hhmm);
    } catch (e) {
      Logger.log("ensureDailyTriggerTime_: " + e);
    }
    handlePromosi(ctx, "", null);
    return true;
  }
  return false;
}

function handlePendingAction(ctx, text) {
  var action = getPendingAction(ctx.key);
  if (!action) return false;
  var t = String(text || "").trim();

  if (action.type === "broadcast_edit") {
    return handleBroadcastFieldInput_(ctx, action, t);
  }

  clearPendingAction(ctx.key);

  if (handlePromoAction_(ctx, action, t)) return true;

  if (action.type === "admin_add") {
    var r1 = addAdminChat(t);
    handleAdminList(ctx, null, r1.notice);
    return true;
  }
  if (action.type === "admin_remove") {
    var r2 = removeAdminChat(t);
    handleAdminList(ctx, null, r2.notice);
    return true;
  }
  if (action.type === "admin_edit") {
    var r3 = updateAdminChat(action.adminId, t);
    handleAdminList(ctx, null, r3.notice);
    return true;
  }
  if (action.type === "request") {
    handleRequest(ctx, "/request " + t);
    return true;
  }
  return false;
}
