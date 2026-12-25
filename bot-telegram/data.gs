// Akses data Supabase (tabel Prisma) untuk bot Apps Script.

function promoMessageWithWebsiteUrl_(message) {
  var site = String(CFG.SITE_URL || "").replace(/\/+$/, "");
  return String(message || "").replace(/(Website\s*:\s*)\/([A-Za-z0-9/_-]*)/gi, function (_, label, path) {
    return label + site + "/" + String(path || "").replace(/^\/+/, "");
  });
}

function getPromo() {
  var res = sbSelect("BotPromo", "select=*&id=eq.default&limit=1");
  if (!res.ok) throw new Error("Gagal membaca konfigurasi BotPromo: " + res.error);
  if (Array.isArray(res.data) && res.data[0]) {
    return Object.assign({}, res.data[0], { message: promoMessageWithWebsiteUrl_(res.data[0].message) });
  }
  if (!CFG.DEFAULT_PROMO || !CFG.DEFAULT_INSTAGRAM_URL || !CFG.DEFAULT_WHATSAPP) {
    throw new Error("Profil bot dari Supabase belum lengkap; BotPromo tidak dapat dibuat.");
  }
  var payload = {
    id: "default",
    message: CFG.DEFAULT_PROMO,
    ctaUrl: null,
    instagramUrl: CFG.DEFAULT_INSTAGRAM_URL,
    whatsapp: CFG.DEFAULT_WHATSAPP,
    enabled: true,
    autoBroadcastEnabled: false,
    autoBroadcastTime: "12:00",
    autoBroadcastLastDate: null,
    autoBroadcastTemplateId: null,
    updatedAt: nowIso()
  };
  var up = sbUpsert("BotPromo", payload, "id");
  if (!up.ok) throw new Error("Gagal membuat konfigurasi BotPromo: " + up.error);
  if (!Array.isArray(up.data) || !up.data[0]) {
    throw new Error("Supabase tidak mengembalikan BotPromo setelah upsert.");
  }
  return Object.assign({}, up.data[0], { message: promoMessageWithWebsiteUrl_(up.data[0].message) });
}

function upsertPromo(patch) {
  var current = getPromo();
  var payload = Object.assign({}, current, patch || {}, { id: "default", updatedAt: nowIso() });
  // hapus field yang tidak ada di tabel
  delete payload.createdAt;
  var res = sbUpsert("BotPromo", payload, "id");
  if (!res.ok) throw new Error("Gagal memperbarui konfigurasi BotPromo: " + res.error);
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
    ctaUrl: promo.ctaUrl && isTelegramSafeUrl(promo.ctaUrl) ? promo.ctaUrl : null
  };
}

function registerSubscriber(ctx) {
  if (!ctx || !ctx.chatId) return;
  try {
    // throttle: jangan tulis DB tiap update (hemat latency/quota)
    var cache = CacheService.getScriptCache();
    var ck = "sub:" + scopeKey(ctx.chatId, ctx.threadId);
    if (cache.get(ck)) return;
    cache.put(ck, "1", 300);
  } catch (e) {}

  var key = scopeKey(ctx.chatId, ctx.threadId);
  var payload = {
    id: randomId("sub"),
    key: key,
    chatId: String(ctx.chatId),
    messageThreadId: ctx.threadId || null,
    isTopic: !!ctx.isTopic,
    chatTitle: (ctx.chat && ctx.chat.title) || null,
    firstName: (ctx.from && ctx.from.first_name) || null,
    username: normalizeHandle(ctx.from && ctx.from.username),
    type: (ctx.chat && ctx.chat.type) || "private",
    lastSeenAt: nowIso(),
    createdAt: nowIso()
  };
  // upsert by key (lebih cepat & aman)
  var up = sbUpsert("BotSubscriber", payload, "key");
  if (!up.ok) {
    // fallback lama
    var upd = sbUpdate("BotSubscriber", "key=eq." + encodeURIComponent(key), {
      chatId: payload.chatId, messageThreadId: payload.messageThreadId, isTopic: payload.isTopic,
      chatTitle: payload.chatTitle, firstName: payload.firstName, username: payload.username,
      type: payload.type, lastSeenAt: payload.lastSeenAt
    });
    if (!(upd.ok && Array.isArray(upd.data) && upd.data.length)) {
      sbInsert("BotSubscriber", [payload], false);
    }
  }
}

function removeSubscriberChat(chatId) {
  if (!chatId) return;
  sbDelete("BotSubscriber", "chatId=eq." + encodeURIComponent(String(chatId)));
}

function getAdminChatIds() {
  // Sumber utama admin: DB (BotAdmin). ENV/script property hanya fallback darurat.
  var ids = {};
  var res = sbSelect("BotAdmin", "select=chatId&chatId=not.is.null&limit=500");
  if (res.ok && Array.isArray(res.data)) {
    res.data.forEach(function (row) { if (row && row.chatId) ids[String(row.chatId)] = true; });
  }
  var dbIds = Object.keys(ids);
  if (dbIds.length > 0) return dbIds;
  cfgAdminIds().forEach(function (id) { if (id) ids[String(id)] = true; });
  return Object.keys(ids);
}

function syncEnvAdmins() {
  // No-op: admin utama disimpan di DB (BotAdmin).
  // ADMIN_CHAT_IDS script property hanya fallback darurat saat DB kosong/error (tidak auto-insert).
  return;
}

function bindAdminIdentity(chatId, username) {
  if (!chatId || !username) return;
  var res = sbSelect("BotAdmin", "select=id,username&chatId=eq." + encodeURIComponent(String(chatId)) + "&limit=1");
  if (!res.ok || !Array.isArray(res.data) || !res.data[0]) return;
  var row = res.data[0];
  if (row.username === username) return;
  sbUpdate("BotAdmin", "id=eq." + encodeURIComponent(row.id), { username: username, updatedAt: nowIso() });
}

function isAdmin(ctx) {
  var username = normalizeHandle(ctx.from && ctx.from.username);
  var chatId = String(ctx.chatId || "");
  var userId = (ctx.from && ctx.from.id) ? String(ctx.from.id) : null;
  var candidates = [];
  [chatId, userId].forEach(function (id) { if (id && candidates.indexOf(id) === -1) candidates.push(id); });

  // cache cepat (mengurangi latency Supabase)
  try {
    var cache = CacheService.getScriptCache();
    var ck = "adm:" + candidates.join(",") + ":" + (username || "");
    var cv = cache.get(ck);
    if (cv === "1") return true;
    if (cv === "0") return false;
    var result = isAdminUncached_(candidates, username, chatId, userId);
    cache.put(ck, result ? "1" : "0", 120);
    return result;
  } catch (e) {
    return isAdminUncached_(candidates, username, chatId, userId);
  }
}

function isAdminUncached_(candidates, username, chatId, userId) {
  var envIds = cfgAdminIds();
  for (var i = 0; i < candidates.length; i++) {
    if (envIds.indexOf(candidates[i]) !== -1) {
      bindAdminIdentity(candidates[i], username);
      return true;
    }
  }

  // 1 query: ambil admin rows (jumlah kecil) lalu cocokkan lokal
  var res = sbSelect("BotAdmin", "select=id,chatId,username&limit=200");
  var rows = (res.ok && Array.isArray(res.data)) ? res.data : [];
  for (var j = 0; j < candidates.length; j++) {
    for (var r = 0; r < rows.length; r++) {
      if (rows[r].chatId && String(rows[r].chatId) === String(candidates[j])) {
        bindAdminIdentity(candidates[j], username);
        return true;
      }
    }
  }
  if (username) {
    for (var k = 0; k < rows.length; k++) {
      var u = normalizeHandle(rows[k].username);
      if (u && u === username) {
        if (!rows[k].chatId) {
          var bindId = userId || chatId;
          sbUpdate("BotAdmin", "id=eq." + encodeURIComponent(rows[k].id), { chatId: String(bindId), username: username, updatedAt: nowIso() });
        } else {
          bindAdminIdentity(rows[k].chatId, username);
        }
        return true;
      }
    }
  }
  // jika DB tidak bisa dibaca, fallback env sudah dicek di atas
  return false;
}

function listAdmins() {
  var res = sbSelect("BotAdmin", "select=id,chatId,username,label&order=createdAt.asc&limit=200");
  return (res.ok && Array.isArray(res.data)) ? res.data : [];
}

function listSubscribers(limit) {
  var res = sbSelect("BotSubscriber", "select=key,chatId,messageThreadId,isTopic,chatTitle,firstName,username,type,lastSeenAt&order=lastSeenAt.desc&limit=" + (limit || 40));
  return (res.ok && Array.isArray(res.data)) ? res.data : [];
}

function addAdminChat(rawText) {
  var parts = String(rawText || "").trim().split(/\s+/);
  var raw = String(parts[0] || "").replace(/^@/, "");
  var label = parts.slice(1).join(" ").slice(0, 80) || null;
  var isId = /^\d{5,20}$/.test(raw);
  var username = !isId ? normalizeHandle(raw) : null;
  if (!isId && !username) return { ok: false, notice: "⚠️ Masukkan Chat ID (5-20 digit) atau @username Telegram." };
  var chatId = isId ? raw : null;
  if (!chatId && username) {
    var chat = tgGetChat("@" + username);
    if (chat.ok && chat.result && chat.result.id) chatId = String(chat.result.id);
  }
  var existing = null;
  if (chatId) {
    var ex1 = sbSelect("BotAdmin", "select=id,chatId,username&chatId=eq." + encodeURIComponent(chatId) + "&limit=1");
    if (ex1.ok && ex1.data && ex1.data[0]) existing = ex1.data[0];
  }
  if (!existing && username) {
    var ex2 = sbSelect("BotAdmin", "select=id,chatId,username&username=ilike." + encodeURIComponent(username) + "&limit=1");
    if (ex2.ok && ex2.data && ex2.data[0]) existing = ex2.data[0];
  }
  var payload = { updatedAt: nowIso() };
  if (chatId) payload.chatId = chatId;
  if (username) payload.username = username;
  if (label) payload.label = label;
  var res;
  if (existing) {
    res = sbUpdate("BotAdmin", "id=eq." + encodeURIComponent(existing.id), payload);
  } else {
    res = sbInsert("BotAdmin", [Object.assign({ id: randomId("adm"), createdAt: nowIso() }, payload)], false);
  }
  if (!res.ok) return { ok: false, notice: "Gagal menambah admin: " + res.error };
  if (chatId) {
    tgSendMessage(chatId, "✅ Anda sekarang admin bot " + CFG.SHORT_BRAND + ". Ketik /menu untuk mulai.");
  }
  return { ok: true, notice: chatId
    ? "✅ Admin " + (username ? "@" + username + " (" + chatId + ")" : chatId) + " tersimpan."
    : "✅ @" + username + " tersimpan. Chat ID akan terisi saat akun itu kirim pesan ke bot." };
}

function removeAdminChat(target) {
  target = String(target || "").trim().replace(/^@/, "");
  if (!/^[a-zA-Z0-9_-]{5,40}$/.test(target)) return { ok: false, notice: "⚠️ Format hapus: /adminremove <chatId|@username|id>" };
  var res = sbDelete("BotAdmin", "or=(id.eq." + encodeURIComponent(target) + ",chatId.eq." + encodeURIComponent(target) + ",username.ilike." + encodeURIComponent(target) + ")");
  if (!res.ok) return { ok: false, notice: "Gagal menghapus admin: " + res.error };
  if (!res.data || !res.data.length) return { ok: false, notice: "⚠️ Admin tidak ditemukan." };
  var row = res.data[0];
  return { ok: true, notice: "✅ Admin " + (row.username ? "@" + row.username : row.chatId || target) + " dihapus." };
}

function updateAdminChat(adminId, rawText) {
  var existingRes = sbSelect("BotAdmin", "select=id,chatId,username,label&id=eq." + encodeURIComponent(adminId) + "&limit=1");
  var existing = (existingRes.ok && existingRes.data && existingRes.data[0]) ? existingRes.data[0] : null;
  if (!existing) return { ok: false, notice: "⚠️ Admin tidak ditemukan." };
  var text = String(rawText || "").trim();
  var parts = text.split("|");
  var main = parts[0].trim();
  var label = parts.slice(1).join("|").trim();
  var tokens = main ? main.split(/\s+/) : [];
  var chatId = existing.chatId;
  var username = existing.username;
  for (var i = 0; i < tokens.length; i++) {
    var token = tokens[i];
    var clean = token.replace(/^@/, "");
    if (token === "-") { username = null; continue; }
    if (/^-?\d{5,20}$/.test(clean)) { chatId = clean; continue; }
    var handle = normalizeHandle(clean);
    if (!handle) return { ok: false, notice: "⚠️ Token tidak valid. Contoh: @jimmyyran 7870070178 | Admin utama" };
    username = handle;
  }
  var payload = { username: username || null, updatedAt: nowIso() };
  if (chatId) payload.chatId = chatId;
  if (label) payload.label = label.slice(0, 80);
  var res = sbUpdate("BotAdmin", "id=eq." + encodeURIComponent(existing.id), payload);
  if (!res.ok) return { ok: false, notice: "Gagal memperbarui admin: " + res.error };
  return { ok: true, notice: "✅ Admin diperbarui: " + (username ? "@" + username : "") + (chatId ? " / " + chatId : "") };
}

function getKnownSubscribers() {
  var res = sbSelect("BotSubscriber", "select=chatId,messageThreadId,isTopic,chatTitle,firstName,username,type,lastSeenAt&order=lastSeenAt.desc&limit=1000");
  var rows = (res.ok && Array.isArray(res.data)) ? res.data : [];
  var seen = {};
  var out = [];
  rows.forEach(function (r) {
    if (!r || !r.chatId) return;
    var chatId = String(r.chatId);
    var threadId = (r.isTopic && r.messageThreadId) ? Number(r.messageThreadId) : null;
    // skip invalid topic rows
    if (r.isTopic && (!threadId || threadId <= 0)) return;
    if (threadId && chatId.indexOf("-") !== 0) return;
    var key = chatId + ":" + (threadId || 0);
    if (seen[key]) return;
    seen[key] = true;
    out.push({
      chatId: chatId,
      threadId: threadId,
      isTopic: !!r.isTopic,
      type: r.type || (chatId.indexOf("-") === 0 ? "supergroup" : "private"),
      chatTitle: r.chatTitle || null,
      firstName: r.firstName || null,
      username: r.username || null,
      lastSeenAt: r.lastSeenAt || null
    });
  });
  return out;
}

function getSubscribers(scope, targetChatId, targetThreadId) {
  var rows = getKnownSubscribers();

  // target spesifik
  if (scope === "chat" && targetChatId) {
    var id = String(targetChatId).trim();
    if (!/^-?\d{5,20}$/.test(id)) return [];
    return rows.filter(function (r) { return String(r.chatId) === id && !r.isTopic; }).length
      ? rows.filter(function (r) { return String(r.chatId) === id && !r.isTopic; })
      : [{ chatId: id, threadId: null, type: id.indexOf("-") === 0 ? "supergroup" : "private", label: id }];
  }
  if (scope === "topic" && targetChatId && targetThreadId) {
    var id2 = String(targetChatId).trim();
    var thread = Number(targetThreadId);
    if (!/^-?\d{5,20}$/.test(id2) || !isFinite(thread) || thread <= 0) return [];
    return rows.filter(function (r) { return String(r.chatId) === id2 && Number(r.threadId) === thread; }).length
      ? rows.filter(function (r) { return String(r.chatId) === id2 && Number(r.threadId) === thread; })
      : [{ chatId: id2, threadId: thread, type: "supergroup", label: id2 + "#" + thread }];
  }

  var v = normalizeScope(scope);
  if (v === "private") return rows.filter(function (r) { return r.type === "private"; });
  if (v === "groups") {
    // Semua target grup + topik (tanpa DM). Sertakan base chat "General" bila belum ada.
    var base = rows.filter(function (r) { return r.type !== "private"; });
    var seenG = {};
    base.forEach(function (r) { if (!r.isTopic) seenG[String(r.chatId)] = true; });
    rows.forEach(function (r) {
      if (r.type !== "private" && r.isTopic && !seenG[String(r.chatId)]) {
        seenG[String(r.chatId)] = true;
        base.push({ chatId: String(r.chatId), threadId: null, type: r.type || "supergroup", chatTitle: r.chatTitle || null });
      }
    });
    return base;
  }
  if (v === "topics" || v === "group_topic" || v === "group_topics") return rows.filter(function (r) { return !!r.isTopic; });

  // all: semua row + pastikan base group (General) ada bila ada topik terdaftar
  var all = rows.slice();
  var seenBase = {};
  all.forEach(function (r) { if (!r.isTopic) seenBase[String(r.chatId)] = true; });
  rows.forEach(function (r) {
    if (r.isTopic && !seenBase[String(r.chatId)]) {
      seenBase[String(r.chatId)] = true;
      all.push({ chatId: String(r.chatId), threadId: null, type: r.type || "supergroup", chatTitle: r.chatTitle || null });
    }
  });
  return all;
}

function listBroadcasts(limit) {
  var res = sbSelect("BotBroadcast", "select=*&order=updatedAt.desc&limit=" + (limit || 12));
  return (res.ok && Array.isArray(res.data)) ? res.data : [];
}

function getBroadcast(id) {
  var res = sbSelect("BotBroadcast", "select=*&id=eq." + encodeURIComponent(id) + "&limit=1");
  return (res.ok && res.data && res.data[0]) ? res.data[0] : null;
}

function saveBroadcast(state, sendAfter) {
  if (!state.title || !state.message) return { ok: false, error: "Judul dan pesan wajib diisi." };
  if ((state.scope === "chat" || state.scope === "topic") && !state.targetChatId) return { ok: false, error: "Chat/Group ID wajib diisi untuk target ini." };
  if (state.scope === "topic" && !state.targetThreadId) return { ok: false, error: "Topic ID wajib diisi untuk target topik." };
  var payload = {
    title: String(state.title).slice(0, 80),
    message: String(state.message).slice(0, 3000),
    ctaUrl: state.ctaUrl || null,
    scope: state.scope || "all",
    targetChatId: (state.scope === "chat" || state.scope === "topic") ? state.targetChatId : null,
    targetThreadId: state.scope === "topic" ? Number(state.targetThreadId) : null,
    enabled: true,
    updatedAt: nowIso()
  };
  var res;
  if (state.id) {
    res = sbUpdate("BotBroadcast", "id=eq." + encodeURIComponent(state.id), payload);
  } else {
    res = sbInsert("BotBroadcast", [Object.assign({ id: randomId("bc"), createdAt: nowIso(), sentCount: 0 }, payload)], false);
  }
  if (!res.ok) return { ok: false, error: res.error };
  var row = (Array.isArray(res.data) && res.data[0]) ? res.data[0] : Object.assign({}, payload, { id: state.id });
  return { ok: true, row: row };
}

function deleteBroadcast(id) {
  return sbDelete("BotBroadcast", "id=eq." + encodeURIComponent(id));
}

function bumpBroadcastSent(id, sent) {
  var row = getBroadcast(id);
  if (!row) return;
  sbUpdate("BotBroadcast", "id=eq." + encodeURIComponent(id), {
    sentCount: Number(row.sentCount || 0) + Number(sent || 0),
    lastSentAt: nowIso(),
    updatedAt: nowIso()
  });
}

function createReviewRequest(clientName, contact) {
  var token = Utilities.getUuid().replace(/-/g, "") + Utilities.getUuid().replace(/-/g, "").slice(0, 8);
  var message = "Halo " + clientName + "! Boleh minta review singkat untuk layanan " + CFG.SHORT_BRAND + "? Terima kasih 🙏";
  var res = sbInsert("ReviewRequest", [{
    id: randomId("rr"),
    token: token,
    clientName: clientName,
    contact: contact,
    channel: "telegram",
    message: message,
    status: "SENT",
    sentAt: nowIso(),
    createdAt: nowIso(),
    updatedAt: nowIso()
  }], false);
  if (!res.ok) return { ok: false, error: res.error };
  return { ok: true, row: Array.isArray(res.data) ? res.data[0] : null };
}

function getReviewRequest(id) {
  var res = sbSelect("ReviewRequest", "select=id,clientName,status,token&id=eq." + encodeURIComponent(id) + "&limit=1");
  return (res.ok && res.data && res.data[0]) ? res.data[0] : null;
}

function markReviewRequestReplied(id) {
  sbUpdate("ReviewRequest", "id=eq." + encodeURIComponent(id), { status: "REPLIED", respondedAt: nowIso(), updatedAt: nowIso() });
}

function insertTestimonial(payload) {
  return sbInsert("Testimonial", [Object.assign({ id: randomId("tes"), createdAt: nowIso(), updatedAt: nowIso() }, payload)], false);
}

function leadsText(args) {
  var limit = Math.max(1, Math.min(20, Number((args && args[0]) || 5)));
  var res = sbSelect("Lead", "select=id,detail,status,createdAt&order=createdAt.desc&limit=" + limit);
  if (!res.ok) return "Gagal memuat lead: " + res.error;
  var data = res.data || [];
  if (!data.length) return "Belum ada lead.";
  var lines = data.map(function (lead, idx) {
    var date = lead.createdAt ? Utilities.formatDate(new Date(lead.createdAt), "Asia/Jakarta", "dd/MM/yyyy HH:mm") : "-";
    var detail = String(lead.detail || "");
    if (detail.length > 220) detail = detail.slice(0, 220) + "...";
    return (idx + 1) + ". [" + (lead.status || "NEW") + "] " + date + "\n" + escapeHtml(detail);
  });
  return "📩 " + data.length + " lead terbaru:\n\n" + lines.join("\n\n");
}

function testimonialsText(args) {
  var limit = Math.max(1, Math.min(20, Number((args && args[0]) || 5)));
  var res = sbSelect("Testimonial", "select=id,clientName,rating,content,published&order=createdAt.desc&limit=" + limit);
  if (!res.ok) return "Gagal memuat testimoni: " + res.error;
  var data = res.data || [];
  if (!data.length) return "Belum ada testimoni.";
  var lines = data.map(function (item, idx) {
    return (idx + 1) + ". " + escapeHtml(item.clientName) + " (" + item.rating + "/5, " + (item.published ? "tayang" : "tersembunyi") + ")\n" + escapeHtml(String(item.content || "").slice(0, 200));
  });
  return "⭐ " + data.length + " testimoni terbaru:\n\n" + lines.join("\n\n");
}

function reviewsText() {
  var res = sbSelect("ReviewRequest", "select=id,token,clientName,contact,channel,status&order=createdAt.desc&limit=20");
  if (!res.ok) return "Gagal memuat review: " + res.error;
  var data = res.data || [];
  if (!data.length) return "Belum ada permintaan review.";
  var lines = data.map(function (item, idx) {
    var link = siteUrlForTelegram("/tugaskawan/review/" + item.token) || (CFG.SITE_URL + "/tugaskawan/review/" + item.token);
    return (idx + 1) + ". " + escapeHtml(item.clientName) + " • " + item.channel + " • " + item.status + "\nTautan: " + link + "\nID: " + item.id;
  });
  return "📝 Permintaan review:\n\n" + lines.join("\n\n");
}
