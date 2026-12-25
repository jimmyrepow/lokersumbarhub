// Broadcast / template / target

function getTargets(scope, targetChatId, targetThreadId) {
  return getSubscribers(scope, targetChatId, targetThreadId);
}

function broadcastEditorKeyboard(state) {
  var scopeLabel = SCOPE_LABELS[state.scope] || state.scope;
  var rows = [
    [{ text: "🎯 Target: " + scopeLabel, callback_data: "b:scope_menu" }],
    [{ text: "✏️ Judul", callback_data: "b:field:title" }, { text: "✏️ Pesan", callback_data: "b:field:message" }, { text: "🔗 CTA", callback_data: "b:field:ctaUrl" }]
  ];
  if (state.scope === "chat" || state.scope === "topic") rows.push([{ text: "💬 Atur Chat/Group ID", callback_data: "b:field:targetChatId" }]);
  if (state.scope === "topic") rows.push([{ text: "🧵 Atur Topic ID", callback_data: "b:field:targetThreadId" }]);
  rows.push([{ text: "✅ Simpan Template", callback_data: "b:save" }, { text: "📢 Simpan & Kirim", callback_data: "b:save_send" }]);
  rows.push([{ text: "⬅️ Daftar Siaran", callback_data: "b:home" }, { text: "❌ Batal", callback_data: "x:cancel" }]);
  return ik(rows);
}

function broadcastEditorText(state) {
  return [
    "📢 " + (state.id ? "Edit" : "Buat") + " Template Broadcast",
    "",
    "Judul: " + (state.title || "(belum diisi)"),
    "Target: " + (SCOPE_LABELS[state.scope] || state.scope) + (state.targetChatId ? " • chat " + state.targetChatId : "") + (state.targetThreadId ? " • topic " + state.targetThreadId : ""),
    "CTA: " + (state.ctaUrl || "(default)"),
    "",
    "Pesan:",
    state.message || "(belum diisi)",
    "",
    "Tekan tombol field untuk mengisi, lalu ✅ Simpan Template."
  ].join("\n");
}

function handleBroadcastHome(ctx, messageId, notice) {
  var templates = listBroadcasts(12);
  var targets = getTargets("all", null, null);
  var topics = targets.filter(function (target) { return !!target.threadId; });
  var privateCount = targets.filter(function (target) { return target.type === "private"; }).length;
  var groupCount = targets.filter(function (target) {
    return (target.type === "group" || target.type === "supergroup") && !target.threadId;
  }).length;
  var rows = templates.map(function (item) {
    return [
      { text: "📤 " + String(item.title || "").slice(0, 26), callback_data: "b:send_confirm:" + item.id },
      { text: "✏️", callback_data: "b:edit:" + item.id },
      { text: "🗑", callback_data: "b:del:" + item.id }
    ];
  });
  rows.push([{ text: "➕ Buat Template Baru", callback_data: "b:new" }]);
  rows.push([{ text: "📢 Siarkan Promo /start", callback_data: "p:broadcast_confirm" }]);
  rows.push([{ text: "🧵 Topik (" + topics.length + ")", callback_data: "top:home" }, { text: "🏠 Menu Utama", callback_data: "m:home" }]);
  showScreen(ctx, messageId, [
    notice || "",
    "📢 Broadcast (template tersimpan: " + templates.length + ")",
    "• Semua chat + grup + topik: " + targets.length,
    "• DM privat: " + privateCount,
    "• Grup biasa: " + groupCount,
    "• Topik grup: " + topics.length,
    "",
    "Tekan 📤 untuk kirim, ✏️ edit, 🗑 hapus."
  ].filter(Boolean).join("\n"), ik(rows));
}

function handleTopicsHome(ctx, messageId) {
  var subs = listSubscribers(80);
  var privates = subs.filter(function (s) { return s.type === "private"; });
  var groups = subs.filter(function (s) { return (s.type === "group" || s.type === "supergroup") && !s.isTopic; });
  var topics = subs.filter(function (s) { return !!s.isTopic; });
  var rows = [];
  topics.slice(0, 12).forEach(function (t) {
    var label = String(t.chatTitle || t.chatId).slice(0, 18) + " #" + t.messageThreadId;
    rows.push([{ text: "🧵 " + label, callback_data: "btopic:" + t.chatId + ":" + t.messageThreadId }]);
  });
  groups.slice(0, 6).forEach(function (g) {
    rows.push([{ text: "👥 " + String(g.chatTitle || g.chatId).slice(0, 28), callback_data: "bchat:" + g.chatId }]);
  });
  rows.push([{ text: "⬅️ Broadcast", callback_data: "b:home" }, { text: "🏠 Menu Utama", callback_data: "m:home" }]);

  var lines = ["🧵 Target Tersimpan", ""];
  lines.push("Chat privat (" + privates.length + "):");
  lines.push(privates.length ? privates.slice(0, 8).map(function (s) { return "• " + (s.firstName || s.username || s.chatId) + " (" + s.chatId + ")"; }).join("\n") : "• (belum ada)");
  lines.push("");
  lines.push("Grup biasa (" + groups.length + "):");
  lines.push(groups.length ? groups.slice(0, 8).map(function (s) { return "• " + (s.chatTitle || s.chatId) + " (" + s.chatId + ")"; }).join("\n") : "• (belum ada)");
  lines.push("");
  lines.push("Topik grup (" + topics.length + "):");
  lines.push(topics.length ? topics.slice(0, 12).map(function (s) { return "• " + (s.chatTitle || s.chatId) + " #" + s.messageThreadId + " (chat " + s.chatId + ")"; }).join("\n") : "• (belum ada — kirim /start di topik grup)");
  lines.push("");
  lines.push("Catatan: Telegram tidak memberi daftar topik otomatis. Pastikan bot ada di grup & kirim /start di tiap topik.");

  showScreen(ctx, messageId, lines.join("\n"), ik(rows));
}


// ---------- Auto-broadcast harian (trigger Apps Script) ----------
function wibNow_() {
  var now = new Date();
  var fmtDate = Utilities.formatDate(now, 'Asia/Jakarta', 'yyyy-MM-dd');
  var fmtTime = Utilities.formatDate(now, 'Asia/Jakarta', 'HH:mm');
  return { date: fmtDate, time: fmtTime };
}

function normalizeHhmm_(v) {
  var m = /^([01]\d|2[0-3]):([0-5]\d)$/.exec(String(v || '').trim());
  return m ? { text: m[1] + ':' + m[2], minutes: Number(m[1]) * 60 + Number(m[2]) } : null;
}

function hhmmToMinutes_(v) {
  var m = /^([01]\d|2[0-3]):([0-5]\d)$/.exec(String(v || '').trim());
  return m ? (Number(m[1]) * 60 + Number(m[2])) : null;
}

function tickGuardActive_() {
  // Deteksi "budget" Telegram: belum dikirim hari ini sama sekali.
  try {
    var props = PropertiesService.getScriptProperties();
    return String(props.getProperty("AUTO_BROADCAST_TICK_GUARD") || "") !== "1";
  } catch (e) { return true; }
}

function autoBroadcastTick() {
  cleanupExtraTriggersOnce_();
  // Guard: tidak pernah kirim lebih dari sekali per hari.
  if (!tickGuardActive_()) {
    Logger.log('autoBroadcastTick skipped: guard sudah kirim hari ini');
    return { ok: true, skipped: 'tick_guard' };
  }
  var lock = LockService.getScriptLock();
  try {
    if (!lock.tryLock(5000)) return { ok: true, skipped: 'locked' };
  } catch (e) {
    return { ok: false, error: 'lock:' + e };
  }
  try {
    var promo = getPromo();
    if (!promo || !promo.autoBroadcastEnabled) return { ok: true, skipped: 'disabled' };

    var targetTime = normalizeHhmm_(promo.autoBroadcastTime || '12:00');
    if (!targetTime) return { ok: false, error: 'invalid_time' };

    var now = wibNow_();
    var nowMinutes = hhmmToMinutes_(now.time);
    // Eksekusi saat jam >= jam target (tahan terhadap drift trigger 1 menit).
    // Guard autoBroadcastLastDate menjamin tepat 1x per hari.
    if (nowMinutes < targetTime.minutes) return { ok: true, skipped: 'not_time', now: now.time, target: targetTime.text };
    if (String(promo.autoBroadcastLastDate || '') === now.date) return { ok: true, skipped: 'already_sent_today' };
    // Guard kedua di Script Properties: tetap aman walau update DB gagal / eksekusi terputus.
    var props = PropertiesService.getScriptProperties();
    if (String(props.getProperty('AUTO_BROADCAST_LAST_DATE') || '') === now.date) {
      return { ok: true, skipped: 'already_sent_today_props' };
    }
    if (!tickGuardActive_()) {
      return { ok: true, skipped: 'tick_guard_already_sent_today' };
    }

    // Tandai SEBELUM mengirim agar trigger per menit tidak pernah mengirim ulang
    // saat error/timeout, dan bikin guard global (tidak kirim ulang hari ini).
    props.setProperty('AUTO_BROADCAST_LAST_DATE', now.date);
    props.setProperty('AUTO_BROADCAST_TICK_GUARD', '1');
    upsertPromo({ autoBroadcastLastDate: now.date });

    var template = null;
    if (promo.autoBroadcastTemplateId) {
      template = getBroadcast(String(promo.autoBroadcastTemplateId));
      if (!template) template = null; // fallback ke promo /start
    }

    var scope = (template && template.scope) || 'groups';
    var targets = getTargets(scope, template && template.targetChatId, template && template.targetThreadId);
    var sent = 0;
    var failed = 0;
    var errors = [];

    var promoPayload = template ? {
      message: template.message || promo.message,
      ctaUrl: template.ctaUrl || null,
      instagramUrl: promo.instagramUrl || CFG.DEFAULT_INSTAGRAM_URL,
      whatsapp: promo.whatsapp || CFG.DEFAULT_WHATSAPP,
      enabled: true,
      title: template.title
    } : promo;

    targets.forEach(function (target) {
      try {
        var targetCtx = makeContext({ id: Number(target.chatId), type: target.type || 'supergroup' }, null, target.threadId);
        targetCtx.threadId = target.threadId;
        var text = (promoPayload.enabled === false) ? 'Halo! 👋 Untuk konsultasi & pemesanan, silakan buka tautan di bawah.' : promoPayload.message;
        var res = send(targetCtx, text, { reply_markup: publicPromoKeyboard(promoPayload) });
        if (res && res.ok) sent++; else { failed++; if (errors.length < 5) errors.push(target.chatId + (target.threadId ? '#' + target.threadId : '') + ': ' + (res && (res.desc || res.error || 'gagal'))); }
      } catch (err) {
        failed++;
        if (errors.length < 5) errors.push(target.chatId + ': ' + err);
      }
      Utilities.sleep(60);
    });

    if (template && template.id) bumpBroadcastSent(template.id, sent);

    Logger.log('autoBroadcastTick sent=' + sent + ' failed=' + failed + ' total=' + targets.length + ' date=' + now.date + ' time=' + now.time);
    return { ok: true, sent: sent, failed: failed, total: targets.length, date: now.date, time: now.time, errors: errors };
  } catch (err) {
    Logger.log('autoBroadcastTick error: ' + err);
    return { ok: false, error: String(err && err.message ? err.message : err) };
  } finally {
    try { lock.releaseLock(); } catch (e2) {}
  }
}
function broadcastPromoNow(ctx, template, messageId) {
  var basePromo = getPromo();
  var promo = template ? {
    message: template.message || basePromo.message,
    ctaUrl: template.ctaUrl || null,
    instagramUrl: basePromo.instagramUrl || CFG.DEFAULT_INSTAGRAM_URL,
    whatsapp: basePromo.whatsapp || CFG.DEFAULT_WHATSAPP,
    enabled: true,
    title: template.title
  } : basePromo;

  var scope = (template && template.scope) || "all";
  var targets = getTargets(scope, template && template.targetChatId, template && template.targetThreadId);
  var sent = 0;
  var failed = 0;
  var errors = [];

  targets.forEach(function (target) {
    try {
      var targetCtx = makeContext({ id: Number(target.chatId), type: target.type || "supergroup" }, null, target.threadId);
      targetCtx.threadId = target.threadId; // pastikan
      var text = (promo.enabled === false) ? "Halo! 👋 Untuk konsultasi & pemesanan, silakan buka tautan di bawah." : promo.message;
      var res = send(targetCtx, text, { reply_markup: publicPromoKeyboard(promo) });
      if (res && res.ok) sent++; else { failed++; if (errors.length < 5) errors.push(target.chatId + (target.threadId ? "#" + target.threadId : "") + ": " + (res && res.desc)); }
    } catch (err) {
      failed++;
      if (errors.length < 5) errors.push(target.chatId + ": " + err);
    }
    Utilities.sleep(60);
  });

  if (template && template.id) bumpBroadcastSent(template.id, sent);

  showScreen(ctx, messageId, [
    "📢 Siaran \"" + ((promo && promo.title) || "Promosi /start") + "\" selesai:",
    "• " + sent + " berhasil",
    "• " + failed + " gagal",
    "• " + targets.length + " target (" + (SCOPE_LABELS[scope] || scope) + ")",
    errors.length ? "" : null,
    errors.length ? "Detail gagal:" : null
  ].concat(errors.map(function (e) { return "• " + e; })).filter(Boolean).join("\n"), backKeyboard(false));
}