// Akses data Supabase: admin bot (BotAdmin).

function getAdminChatIds() {
  var ids = {};
  var res = sbSelect("BotAdmin", "select=chatId&chatId=not.is.null&limit=500");
  if (res.ok && Array.isArray(res.data)) {
    res.data.forEach(function (row) {
      if (row && row.chatId) ids[String(row.chatId)] = true;
    });
  }
  var dbIds = Object.keys(ids);
  if (dbIds.length > 0) return dbIds;
  cfgAdminIds().forEach(function (id) {
    if (id) ids[String(id)] = true;
  });
  return Object.keys(ids);
}

function syncEnvAdmins() {
  // Admin utama disimpan di DB (BotAdmin). Property hanya fallback darurat.
  return;
}

function bindAdminIdentity(chatId, username) {
  if (!chatId || !username) return;
  var res = sbSelect(
    "BotAdmin",
    "select=id,username&chatId=eq." +
      encodeURIComponent(String(chatId)) +
      "&limit=1"
  );
  if (!res.ok || !Array.isArray(res.data) || !res.data[0]) return;
  var row = res.data[0];
  if (row.username === username) return;
  sbUpdate(
    "BotAdmin",
    "id=eq." + encodeURIComponent(row.id),
    { username: username, updatedAt: nowIso() }
  );
}

function isPrivateChat_(ctx) {
  return !!(ctx && ctx.chat && ctx.chat.type === "private");
}

function adminIdentityCandidates_(ctx) {
  var ids = [];
  var userId = (ctx && ctx.from && ctx.from.id) ? String(ctx.from.id) : "";
  if (userId) ids.push(userId);
  // chatId hanya dipakai di chat privat (chatId = User ID).
  // Di grup, chatId milik grup sehingga tidak boleh memberi admin ke semua anggota.
  if (isPrivateChat_(ctx) && ctx.chatId) {
    var chatId = String(ctx.chatId);
    if (ids.indexOf(chatId) === -1) ids.push(chatId);
  }
  return ids;
}

function getUserRole(ctx) {
  return isAdmin(ctx) ? "admin" : "user";
}

function isAdmin(ctx) {
  var username = normalizeHandle(ctx && ctx.from && ctx.from.username);
  var chatId = String((ctx && ctx.chatId) || "");
  var userId = (ctx && ctx.from && ctx.from.id) ? String(ctx.from.id) : null;
  var candidates = adminIdentityCandidates_(ctx);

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

  var res = sbSelect("BotAdmin", "select=id,chatId,username&limit=200");
  var rows = (res.ok && Array.isArray(res.data)) ? res.data : [];
  for (var j = 0; j < candidates.length; j++) {
    for (var r = 0; r < rows.length; r++) {
      if (rows[r].chatId &&
          String(rows[r].chatId) === String(candidates[j])) {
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
          sbUpdate(
            "BotAdmin",
            "id=eq." + encodeURIComponent(rows[k].id),
            {
              chatId: String(bindId),
              username: username,
              updatedAt: nowIso()
            }
          );
        } else {
          bindAdminIdentity(rows[k].chatId, username);
        }
        return true;
      }
    }
  }

  // Aturan baru: di grup, hanya admin grup (Telegram) yang boleh memakai bot.
  // Cek status admin grup langsung ke Telegram agar admin grup tetap bisa
  // membuka menu dan mengirim siaran/broadcast tanpa harus didaftarkan manual.
  if (userId && /^-/.test(String(chatId))) {
    var member = tgGetChatMember(chatId, userId);
    if (member && member.ok && member.result) {
      var status = String(member.result.status || "");
      if (status === "administrator" || status === "creator") {
        bindAdminIdentity(userId, username);
        return true;
      }
    }
  }
  return false;
}

function listAdmins() {
  var res = sbSelect(
    "BotAdmin",
    "select=id,chatId,username,label&order=createdAt.asc&limit=200"
  );
  return (res.ok && Array.isArray(res.data)) ? res.data : [];
}

function addAdminChat(rawText) {
  var parts = String(rawText || "").trim().split(/\s+/);
  var raw = String(parts[0] || "").replace(/^@/, "");
  var label = parts.slice(1).join(" ").slice(0, 80) || null;
  var isId = /^\d{5,20}$/.test(raw);
  var username = !isId ? normalizeHandle(raw) : null;
  if (!isId && !username) {
    return {
      ok: false,
      notice: "⚠️ Masukkan Chat ID (5-20 digit) atau @username Telegram."
    };
  }
  var chatId = isId ? raw : null;
  if (!chatId && username) {
    var chat = tgGetChat("@" + username);
    if (chat.ok && chat.result && chat.result.id) {
      chatId = String(chat.result.id);
    }
  }
  var existing = null;
  if (chatId) {
    var ex1 = sbSelect(
      "BotAdmin",
      "select=id,chatId,username&chatId=eq." +
        encodeURIComponent(chatId) +
        "&limit=1"
    );
    if (ex1.ok && ex1.data && ex1.data[0]) existing = ex1.data[0];
  }
  if (!existing && username) {
    var ex2 = sbSelect(
      "BotAdmin",
      "select=id,chatId,username&username=ilike." +
        encodeURIComponent(username) +
        "&limit=1"
    );
    if (ex2.ok && ex2.data && ex2.data[0]) existing = ex2.data[0];
  }
  var payload = { updatedAt: nowIso() };
  if (chatId) payload.chatId = chatId;
  if (username) payload.username = username;
  if (label) payload.label = label;
  var res;
  if (existing) {
    res = sbUpdate(
      "BotAdmin",
      "id=eq." + encodeURIComponent(existing.id),
      payload
    );
  } else {
    res = sbInsert(
      "BotAdmin",
      [Object.assign({ id: randomId("adm"), createdAt: nowIso() }, payload)],
      false
    );
  }
  if (!res.ok) {
    return { ok: false, notice: "Gagal menambah admin: " + res.error };
  }
  if (chatId) {
    tgSendMessage(
      chatId,
      "✅ Anda sekarang admin bot " + CFG.SHORT_BRAND +
        ". Ketik /menu untuk mulai."
    );
  }
  var notice = chatId
    ? "✅ Admin " +
      (username ? "@" + username + " (" + chatId + ")" : chatId) +
      " tersimpan."
    : "✅ @" + username +
      " tersimpan. Chat ID akan terisi saat akun itu kirim pesan ke bot.";
  return { ok: true, notice: notice };
}

function removeAdminChat(target) {
  target = String(target || "").trim().replace(/^@/, "");
  if (!/^[a-zA-Z0-9_-]{5,40}$/.test(target)) {
    return {
      ok: false,
      notice: "⚠️ Format hapus: /adminremove <chatId|@username|id>"
    };
  }
  var query = "or=(id.eq." + encodeURIComponent(target) +
    ",chatId.eq." + encodeURIComponent(target) +
    ",username.ilike." + encodeURIComponent(target) + ")";
  var res = sbDelete("BotAdmin", query);
  if (!res.ok) {
    return { ok: false, notice: "Gagal menghapus admin: " + res.error };
  }
  if (!res.data || !res.data.length) {
    return { ok: false, notice: "⚠️ Admin tidak ditemukan." };
  }
  var row = res.data[0];
  return {
    ok: true,
    notice: "✅ Admin " +
      (row.username ? "@" + row.username : row.chatId || target) +
      " dihapus."
  };
}

function updateAdminChat(adminId, rawText) {
  var existingRes = sbSelect(
    "BotAdmin",
    "select=id,chatId,username,label&id=eq." +
      encodeURIComponent(adminId) +
      "&limit=1"
  );
  var existing = (existingRes.ok && existingRes.data && existingRes.data[0])
    ? existingRes.data[0]
    : null;
  if (!existing) {
    return { ok: false, notice: "⚠️ Admin tidak ditemukan." };
  }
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
    if (token === "-") {
      username = null;
      continue;
    }
    if (/^-?\d{5,20}$/.test(clean)) {
      chatId = clean;
      continue;
    }
    var handle = normalizeHandle(clean);
    if (!handle) {
      return {
        ok: false,
        notice: "⚠️ Token tidak valid. Contoh: @jimmyyran 7870070178 | Admin utama"
      };
    }
    username = handle;
  }
  var payload = { username: username || null, updatedAt: nowIso() };
  if (chatId) payload.chatId = chatId;
  if (label) payload.label = label.slice(0, 80);
  var res = sbUpdate(
    "BotAdmin",
    "id=eq." + encodeURIComponent(existing.id),
    payload
  );
  if (!res.ok) {
    return { ok: false, notice: "Gagal memperbarui admin: " + res.error };
  }
  return {
    ok: true,
    notice: "✅ Admin diperbarui: " +
      (username ? "@" + username : "") +
      (chatId ? " / " + chatId : "")
  };
}
