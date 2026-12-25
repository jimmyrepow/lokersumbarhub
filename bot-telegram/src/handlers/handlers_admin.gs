// Handler admin: daftar admin dan perintah /promosi.

function adminListKeyboard_(dbRows, candidates) {
  var rows = [];
  dbRows.slice(0, 8).forEach(function (admin) {
    var name = String(
      admin.username ? "@" + admin.username : (admin.chatId || admin.id)
    ).slice(0, 22);
    rows.push([
      { text: "✏️ " + name, callback_data: "edadm:" + admin.id },
      {
        text: "🗑 " + String(admin.chatId || name).slice(0, 18),
        callback_data: "del:" + admin.id
      }
    ]);
  });
  candidates.slice(0, 6).forEach(function (sub) {
    rows.push([{
      text: "➕ @" + String(sub.username).slice(0, 24),
      callback_data: "addu:" + sub.username
    }]);
  });
  rows.push([
    { text: "➕ Tambah @username / ID", callback_data: "act:admin_add" },
    { text: "🗑 Hapus Manual", callback_data: "act:admin_remove" }
  ]);
  rows.push([{ text: "🏠 Menu Utama", callback_data: "m:home" }]);
  return ik(rows);
}

function handleAdminList(ctx, messageId, notice) {
  var dbRows = listAdmins();
  var effective = getAdminChatIds();
  var subs = listSubscribers(40);
  var lines = dbRows.map(function (a) {
    var id = a.chatId || "(belum terhubung)";
    var user = a.username ? " (@" + a.username + ")" : "";
    return "• " + id + user + " — " + (a.label || "Admin bot");
  });
  var candidates = subs.filter(function (s) {
    var isNumeric = /^\d{5,20}$/.test(String(s.chatId));
    return isNumeric &&
      effective.indexOf(String(s.chatId)) === -1 &&
      s.username;
  }).slice(0, 8);
  var subLines = candidates.map(function (s) {
    return "• @" + s.username + " (" + s.chatId + ")";
  });

  var body = [
    notice || "",
    "👤 Admin efektif (" + effective.length + "): " +
      (effective.join(", ") || "-"),
    "",
    "Tersimpan di database (" + lines.length + "):",
    lines.length ? lines.join("\n") : "(kosong)",
    "",
    "Username terbaru yang bisa ditambah (" + subLines.length + "):",
    subLines.length
      ? subLines.join("\n")
      : "(kosong — minta calon admin kirim /chatid dulu)"
  ].filter(Boolean).join("\n");
  showScreen(ctx, messageId, body, adminListKeyboard_(dbRows, candidates));
}

function promoSummaryText_(promo) {
  var autoState = promo.autoBroadcastEnabled
    ? "ON (" + (promo.autoBroadcastTime || "12:00") + " WIB)"
    : "OFF";
  var lastDate = promo.autoBroadcastLastDate
    ? " • terakhir: " + promo.autoBroadcastLastDate
    : "";
  return [
    "📣 Promosi /start (" + (promo.enabled ? "AKTIF" : "NONAKTIF") + ")",
    "",
    promo.message,
    "",
    "WhatsApp: " + (promo.whatsapp || CFG.DEFAULT_WHATSAPP),
    "Instagram: " + (promo.instagramUrl || CFG.DEFAULT_INSTAGRAM_URL),
    "Tombol CTA: " + (promo.ctaUrl || "(tidak ada)"),
    "Auto siaran harian: " + autoState + lastDate,
    "",
    "Pilih tombol di bawah, atau ketik /promosi <teks>."
  ].join("\n");
}

function handlePromosiText_(ctx, args, lower, promo, messageId) {
  if (lower === "on" || lower === "off") {
    upsertPromo({ enabled: lower === "on" });
    handlePromosi(ctx, "", null);
    return true;
  }
  if (lower === "broadcast") {
    broadcastPromoNow(ctx, null, messageId);
    return true;
  }
  if (lower === "auto on" || lower === "auto off") {
    var autoOn = lower === "auto on";
    upsertPromo({ autoBroadcastEnabled: autoOn });
    if (autoOn) {
      try {
        ensureDailyTriggerTime_(promo.autoBroadcastTime || "12:00");
      } catch (e) {
        Logger.log("ensureDailyTriggerTime_: " + e);
      }
    }
    handlePromosi(ctx, "", null);
    return true;
  }
  if (lower.indexOf("time ") === 0 || lower.indexOf("jam ") === 0) {
    var rawTime = args.replace(/^(time|jam)\s+/i, "").trim();
    var tm = /^([01]\d|2[0-3]):([0-5]\d)$/.exec(rawTime);
    if (!tm) {
      send(ctx, "Format jam tidak valid. Contoh: /promosi time 12:00 (WIB).");
      return true;
    }
    var jamBaru = tm[1] + ":" + tm[2];
    upsertPromo({ autoBroadcastTime: jamBaru });
    try {
      ensureDailyTriggerTime_(jamBaru);
    } catch (e) {
      Logger.log("ensureDailyTriggerTime_: " + e);
    }
    handlePromosi(ctx, "", null);
    return true;
  }
  if (lower.indexOf("url ") === 0) {
    var rawUrl = args.slice(4).trim();
    var ctaUrl = rawUrl === "-" ? null : rawUrl;
    if (ctaUrl && !isTelegramSafeUrl(ctaUrl)) {
      send(
        ctx,
        "URL harus publik http/https (bukan localhost). Kirim '-' untuk reset."
      );
      return true;
    }
    upsertPromo({ ctaUrl: ctaUrl });
    handlePromosi(ctx, "", null);
    return true;
  }
  if (lower.indexOf("wa ") === 0 || lower.indexOf("whatsapp ") === 0) {
    var rawWa = args.replace(/^(wa|whatsapp)\s+/i, "").trim();
    var digits = rawWa.replace(/\D/g, "");
    var normalized = normalizeWhatsapp(digits);
    if (!normalized || digits.length < 9 || digits.length > 15) {
      send(ctx, "Nomor WhatsApp tidak valid. Contoh: 083186076296");
      return true;
    }
    upsertPromo({ whatsapp: normalized });
    handlePromosi(ctx, "", null);
    return true;
  }
  if (lower.indexOf("ig ") === 0 || lower.indexOf("instagram ") === 0) {
    var rawIg = args.replace(/^(ig|instagram)\s+/i, "").trim();
    if (!isTelegramSafeUrl(rawIg)) {
      send(ctx, "URL Instagram harus publik http/https.");
      return true;
    }
    upsertPromo({ instagramUrl: rawIg });
    handlePromosi(ctx, "", null);
    return true;
  }
  return false;
}

function handlePromosi(ctx, argsText, messageId) {
  var args = String(argsText || "").trim();
  var promo = getPromo();
  if (!args) {
    showScreen(
      ctx,
      messageId,
      promoSummaryText_(promo),
      promoMenuKeyboard(promo)
    );
    return;
  }
  if (handlePromosiText_(ctx, args, args.toLowerCase(), promo, messageId)) {
    return;
  }
  if (args.length < 10 || args.length > 3000) {
    send(ctx, "Pesan promosi harus 10-3000 karakter.");
    return;
  }
  upsertPromo({ message: args });
  send(
    ctx,
    "✅ Pesan promosi /start diperbarui.",
    { reply_markup: menuKeyboard() }
  );
}
