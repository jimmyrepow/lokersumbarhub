// Broadcast manual: editor template, daftar target, dan pengiriman.

function getTargets(scope, targetChatId, targetThreadId) {
  return getSubscribers(scope, targetChatId, targetThreadId);
}

function scopeSummary_(targets) {
  var privateCount = targets.filter(function (t) {
    return t.type === "private";
  }).length;
  var groupCount = targets.filter(function (t) {
    return (t.type === "group" || t.type === "supergroup") && !t.threadId;
  }).length;
  var topics = targets.filter(function (t) { return !!t.threadId; });
  return {
    privateCount: privateCount,
    groupCount: groupCount,
    topics: topics
  };
}

function broadcastEditorKeyboard(state) {
  var scopeLabel = SCOPE_LABELS[state.scope] || state.scope;
  var rows = [
    [{ text: "🎯 Target: " + scopeLabel, callback_data: "b:scope_menu" }],
    [
      { text: "✏️ Judul", callback_data: "b:field:title" },
      { text: "✏️ Pesan", callback_data: "b:field:message" },
      { text: "🔗 CTA", callback_data: "b:field:ctaUrl" }
    ]
  ];
  if (state.scope === "chat" || state.scope === "topic") {
    rows.push([{
      text: "💬 Atur Chat/Group ID",
      callback_data: "b:field:targetChatId"
    }]);
  }
  if (state.scope === "topic") {
    rows.push([{
      text: "🧵 Atur Topic ID",
      callback_data: "b:field:targetThreadId"
    }]);
  }
  rows.push([
    { text: "✅ Simpan Template", callback_data: "b:save" },
    { text: "📢 Simpan & Kirim", callback_data: "b:save_send" }
  ]);
  rows.push([
    { text: "⬅️ Daftar Siaran", callback_data: "b:home" },
    { text: "❌ Batal", callback_data: "x:cancel" }
  ]);
  return ik(rows);
}

function broadcastEditorText(state) {
  var targetLabel = SCOPE_LABELS[state.scope] || state.scope;
  if (state.targetChatId) targetLabel += " • chat " + state.targetChatId;
  if (state.targetThreadId) targetLabel += " • topic " + state.targetThreadId;
  return [
    "📢 " + (state.id ? "Edit" : "Buat") + " Template Broadcast",
    "",
    "Judul: " + (state.title || "(belum diisi)"),
    "Target: " + targetLabel,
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
  var summary = scopeSummary_(targets);
  var rows = templates.map(function (item) {
    return [
      {
        text: "📤 " + String(item.title || "").slice(0, 26),
        callback_data: "b:send_confirm:" + item.id
      },
      { text: "✏️", callback_data: "b:edit:" + item.id },
      { text: "🗑", callback_data: "b:del:" + item.id }
    ];
  });
  rows.push([{ text: "➕ Buat Template Baru", callback_data: "b:new" }]);
  rows.push([{
    text: "📢 Siarkan Promo /start",
    callback_data: "p:broadcast_confirm"
  }]);
  rows.push([
    {
      text: "🧵 Topik (" + summary.topics.length + ")",
      callback_data: "top:home"
    },
    { text: "🏠 Menu Utama", callback_data: "m:home" }
  ]);
  var body = [
    notice || "",
    "📢 Broadcast (template tersimpan: " + templates.length + ")",
    "• Semua chat + grup + topik: " + targets.length,
    "• DM privat: " + summary.privateCount,
    "• Grup biasa: " + summary.groupCount,
    "• Topik grup: " + summary.topics.length,
    "",
    "Tekan 📤 untuk kirim, ✏️ edit, 🗑 hapus."
  ].filter(Boolean).join("\n");
  showScreen(ctx, messageId, body, ik(rows));
}

function subscriberListText_(items, render) {
  if (!items.length) return "• (belum ada)";
  return items.slice(0, 8).map(render).join("\n");
}

function handleTopicsHome(ctx, messageId) {
  var subs = getKnownSubscribers();
  var privates = subs.filter(function (s) { return s.type === "private"; });
  var groups = subs.filter(function (s) {
    return (s.type === "group" || s.type === "supergroup") && !s.isTopic;
  });
  var topics = subs.filter(function (s) { return !!s.isTopic; });
  var groupIds = {};
  groups.forEach(function (g) { groupIds[String(g.chatId)] = true; });
  topics.forEach(function (t) { groupIds[String(t.chatId)] = true; });
  var rows = [];
  topics.slice(0, 12).forEach(function (t) {
    var label = String(t.chatTitle || t.chatId).slice(0, 18) +
      " #" + t.messageThreadId;
    rows.push([{
      text: "🧵 " + label,
      callback_data: "btopic:" + t.chatId + ":" + t.messageThreadId
    }]);
  });
  groups.slice(0, 6).forEach(function (g) {
    rows.push([{
      text: "👥 " + String(g.chatTitle || g.chatId).slice(0, 28),
      callback_data: "bchat:" + g.chatId
    }]);
  });
  rows.push([
    { text: "⬅️ Broadcast", callback_data: "b:home" },
    { text: "🏠 Menu Utama", callback_data: "m:home" }
  ]);

  var lines = ["🧵 Target Tersimpan", ""];
  lines.push("Chat privat (" + privates.length + "):");
  lines.push(subscriberListText_(privates, function (s) {
    return "• " + (s.firstName || s.username || s.chatId) +
      " (" + s.chatId + ")";
  }));
  lines.push("");
  lines.push("Grup biasa (" + groups.length + "):");
  lines.push(subscriberListText_(groups, function (s) {
    return "• " + (s.chatTitle || s.chatId) + " (" + s.chatId + ")";
  }));
  lines.push("");
  lines.push("Topik grup (" + topics.length + "):");
  if (!topics.length) {
    lines.push("• (belum ada — kirim /start di topik grup)");
  } else {
    topics.slice(0, 12).forEach(function (s) {
      lines.push("• " + (s.chatTitle || s.chatId) +
        " #" + s.messageThreadId + " (chat " + s.chatId + ")");
    });
  }
  lines.push("");
  lines.push("Grup terdeteksi: " + Object.keys(groupIds).length + ". Topik terdeteksi: " + topics.length + ".");
  lines.push("");
  lines.push(
    "Catatan: daftar topik diambil otomatis dari aktivitas grup dan disimpan di database. " +
      "Topik General ikut terkirim lewat target grup."
  );
  var groupList = Object.keys(groupIds);
  var notAdmin = [];
  groupList.slice(0, 5).forEach(function (cid) {
    if (botIsAdminInChat_(cid) === false) notAdmin.push(cid);
  });
  if (notAdmin.length) {
    lines.push("");
    lines.push(
      "⚠️ Bot belum admin di grup: " + notAdmin.join(", ") +
        ". Jadikan bot admin atau matikan privacy mode di BotFather agar pesan semua topik diterima otomatis."
    );
  }
  showScreen(ctx, messageId, lines.join("\n"), ik(rows));
}

function sendBroadcastTargets_(targets, promo) {
  var sent = 0;
  var failed = 0;
  var errors = [];
  targets.forEach(function (target) {
    try {
      var targetCtx = makeContext(
        { id: Number(target.chatId), type: target.type || "supergroup" },
        null,
        target.threadId
      );
      targetCtx.threadId = target.threadId;
      var text = promo.enabled === false
        ? "Halo! 👋 Untuk konsultasi & pemesanan, silakan buka tautan di bawah."
        : promo.message;
      var res = send(targetCtx, text, {
        reply_markup: publicPromoKeyboard(promo)
      });
      if (res && res.ok) {
        sent++;
      } else {
        failed++;
        if (errors.length < 5) {
          var label = target.chatId +
            (target.threadId ? "#" + target.threadId : "");
          errors.push(label + ": " + (res && res.desc));
        }
      }
    } catch (err) {
      failed++;
      if (errors.length < 5) errors.push(target.chatId + ": " + err);
    }
    Utilities.sleep(60);
  });
  return { sent: sent, failed: failed, errors: errors };
}

function broadcastPromoNow(ctx, template, messageId) {
  var basePromo = getPromo();
  var promo = promoBroadcastPayload_(basePromo, template);
  var scope = (template && template.scope) || "all";
  var targets = getTargets(
    scope,
    template && template.targetChatId,
    template && template.targetThreadId
  );
  var result = sendBroadcastTargets_(targets, promo);
  if (template && template.id) {
    bumpBroadcastSent(template.id, result.sent);
  }

  var summary = [
    "📢 Siaran \"" + ((promo && promo.title) || "Promosi /start") +
      "\" selesai:",
    "• " + result.sent + " berhasil",
    "• " + result.failed + " gagal",
    "• " + targets.length + " target (" +
      (SCOPE_LABELS[scope] || scope) + ")",
    result.errors.length ? "" : null,
    result.errors.length ? "Detail gagal:" : null
  ].concat(result.errors.map(function (e) {
    return "• " + e;
  })).filter(Boolean).join("\n");
  showScreen(ctx, messageId, summary, backKeyboard(false));
}
