// Akses data Supabase: BotPromo, kanal promo, dan subscriber.

function promoMessageWithWebsiteUrl_(message) {
  var site = String(CFG.SITE_URL || "").replace(/\/+$/, "");
  return String(message || "").replace(
    /(Website\s*:\s*)\/([A-Za-z0-9/_-]*)/gi,
    function (_, label, path) {
      return label + site + "/" + String(path || "").replace(/^\/+/, "");
    }
  );
}

function isStalePromoForProfile_(message, profile) {
  var text = String(message || "");
  if (String(profile || "").toLowerCase() !== "tugaskawan") return false;
  return /LOKERSUMBARHUB\s+BY\s+SUMBARHUB|Informasi Lowongan Kerja Sumatera Barat|Cari lowongan kerja terbaru|Fitur untuk Pencari Kerja|Untuk Perusahaan|Temukan peluang,\s*bangun karier|@lokersumbarhub|sumbarhub\.id\/loker|\bKAWANNUGAS\b|@kawannugas\.id|\bjoki\b/i.test(text);
}

function isStalePromoRow_(row) {
  if (!row) return false;
  var channels = String(row.instagramUrl || "") + " " + String(row.ctaUrl || "");
  return isStalePromoForProfile_(row.message, CFG.PROFILE)
    || (String(CFG.PROFILE || "").toLowerCase() === "tugaskawan"
      && /lokersumbarhub|kawannugas\.id/i.test(channels));
}

function getPromo() {
  var res = sbSelect("BotPromo", "select=*&id=eq.default&limit=1");
  if (!res.ok) {
    throw new Error("Gagal membaca konfigurasi BotPromo: " + res.error);
  }
  var current = Array.isArray(res.data) && res.data[0] ? res.data[0] : null;
  if (current && !isStalePromoRow_(current)) {
    return Object.assign({}, current, {
      message: promoMessageWithWebsiteUrl_(current.message)
    });
  }
  if (!CFG.DEFAULT_PROMO || !CFG.DEFAULT_INSTAGRAM_URL || !CFG.DEFAULT_WHATSAPP) {
    throw new Error(
      "Profil bot dari Supabase belum lengkap; BotPromo tidak dapat dibuat."
    );
  }
  var payload = {
    id: "default",
    message: CFG.DEFAULT_PROMO,
    ctaUrl: CFG.DEFAULT_INSTAGRAM_URL,
    instagramUrl: CFG.DEFAULT_INSTAGRAM_URL,
    whatsapp: CFG.DEFAULT_WHATSAPP,
    enabled: current ? current.enabled !== false : true,
    autoBroadcastEnabled: current ? Boolean(current.autoBroadcastEnabled) : false,
    autoBroadcastTime: current && current.autoBroadcastTime ? current.autoBroadcastTime : "16:00",
    autoBroadcastLastDate: current ? current.autoBroadcastLastDate : null,
    autoBroadcastTemplateId: current ? current.autoBroadcastTemplateId : null,
    updatedAt: nowIso()
  };
  var up = sbUpsert("BotPromo", payload, "id");
  if (!up.ok) {
    throw new Error("Gagal membuat konfigurasi BotPromo: " + up.error);
  }
  if (!Array.isArray(up.data) || !up.data[0]) {
    throw new Error("Supabase tidak mengembalikan BotPromo setelah upsert.");
  }
  return Object.assign({}, up.data[0], {
    message: promoMessageWithWebsiteUrl_(up.data[0].message)
  });
}

function upsertPromo(patch) {
  if (patch && patch.message && isStalePromoForProfile_(patch.message, CFG.PROFILE)) {
    throw new Error("Promosi TugasKawan tidak boleh memakai teks LokerSumbarHub, KawanNugas, atau joki.");
  }
  if (patch && String(CFG.PROFILE || "").toLowerCase() === "tugaskawan"
      && /lokersumbarhub|kawannugas\.id/i.test(String(patch.ctaUrl || "") + " " + String(patch.instagramUrl || ""))) {
    throw new Error("Tautan promosi harus mengarah ke kanal TugasKawan (@tugaskawan.id).");
  }
  var current = getPromo();
  var payload = Object.assign({}, current, patch || {}, {
    id: "default",
    updatedAt: nowIso()
  });
  delete payload.createdAt;
  var res = sbUpsert("BotPromo", payload, "id");
  if (!res.ok) {
    throw new Error("Gagal memperbarui konfigurasi BotPromo: " + res.error);
  }
  if (!Array.isArray(res.data) || !res.data[0]) {
    throw new Error("Supabase tidak mengembalikan BotPromo setelah pembaruan.");
  }
  return res.data[0];
}

function promoChannels(promo) {
  promo = promo || {};
  return {
    instagramUrl: normalizeInstagramUrl(promo.instagramUrl),
    whatsapp: normalizeWhatsapp(promo.whatsapp || CFG.DEFAULT_WHATSAPP),
    ctaUrl: promo.ctaUrl && isTelegramSafeUrl(promo.ctaUrl)
      ? promo.ctaUrl
      : null
  };
}

function normalizeSubscriberThread_(ctx) {
  var chatType = (ctx && ctx.chat && ctx.chat.type) || "private";
  var isGroup = chatType === "group" || chatType === "supergroup";
  var raw = Number(ctx && ctx.threadId) || 0;
  // Topic General (ID 1) diperlakukan sebagai target grup utama (tanpa thread).
  // Topik lain (ID > 1) disimpan sebagai target topik tersendiri.
  if (isGroup && raw > 1) return { threadId: raw, isTopic: true };
  return { threadId: null, isTopic: false };
}

function upsertSubscriber_(payload) {
  var up = sbUpsert("BotSubscriber", payload, "key");
  if (!up.ok) {
    var upd = sbUpdate(
      "BotSubscriber",
      "key=eq." + encodeURIComponent(payload.key),
      {
        chatId: payload.chatId,
        messageThreadId: payload.messageThreadId,
        isTopic: payload.isTopic,
        chatTitle: payload.chatTitle,
        firstName: payload.firstName,
        username: payload.username,
        type: payload.type,
        lastSeenAt: payload.lastSeenAt
      }
    );
    if (!(upd.ok && Array.isArray(upd.data) && upd.data.length)) {
      sbInsert("BotSubscriber", [payload], false);
    }
  }
}

function ensureGroupBaseSubscriber_(ctx) {
  if (!ctx || !ctx.chatId) return;
  try {
    var cache = CacheService.getScriptCache();
    var ck = "subbase:" + String(ctx.chatId);
    if (cache.get(ck)) return;
    cache.put(ck, "1", 600);
  } catch (e) {}
  upsertSubscriber_({
    id: randomId("sub"),
    key: scopeKey(ctx.chatId, null),
    chatId: String(ctx.chatId),
    messageThreadId: null,
    isTopic: false,
    chatTitle: (ctx.chat && ctx.chat.title) || null,
    firstName: null,
    username: null,
    type: (ctx.chat && ctx.chat.type) || "supergroup",
    lastSeenAt: nowIso(),
    createdAt: nowIso()
  });
}

function registerSubscriber(ctx) {
  if (!ctx || !ctx.chatId) return;
  var topic = normalizeSubscriberThread_(ctx);
  try {
    // Throttle agar tidak menulis DB setiap update.
    var cache = CacheService.getScriptCache();
    var ck = "sub:" + scopeKey(ctx.chatId, topic.threadId);
    if (cache.get(ck)) return;
    cache.put(ck, "1", 300);
  } catch (e) {}

  var key = scopeKey(ctx.chatId, topic.threadId);
  upsertSubscriber_({
    id: randomId("sub"),
    key: key,
    chatId: String(ctx.chatId),
    messageThreadId: topic.threadId,
    isTopic: topic.isTopic,
    chatTitle: (ctx.chat && ctx.chat.title) || null,
    firstName: (ctx.from && ctx.from.first_name) || null,
    username: normalizeHandle(ctx.from && ctx.from.username),
    type: (ctx.chat && ctx.chat.type) || "private",
    lastSeenAt: nowIso(),
    createdAt: nowIso()
  });
  if (topic.isTopic) ensureGroupBaseSubscriber_(ctx);
}

function removeSubscriberChat(chatId) {
  if (!chatId) return;
  sbDelete(
    "BotSubscriber",
    "chatId=eq." + encodeURIComponent(String(chatId))
  );
}
