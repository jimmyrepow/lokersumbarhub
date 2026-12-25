// Akses data Supabase: subscriber, target broadcast, dan template siaran.

function listSubscribers(limit) {
  var query = "select=key,chatId,messageThreadId,isTopic,chatTitle," +
    "firstName,username,type,lastSeenAt&order=lastSeenAt.desc&limit=" +
    (limit || 40);
  var res = sbSelect("BotSubscriber", query);
  return (res.ok && Array.isArray(res.data)) ? res.data : [];
}

function getKnownSubscribers() {
  var query = "select=chatId,messageThreadId,isTopic,chatTitle,firstName," +
    "username,type,lastSeenAt&order=lastSeenAt.desc&limit=1000";
  var res = sbSelect("BotSubscriber", query);
  var rows = (res.ok && Array.isArray(res.data)) ? res.data : [];
  var seen = {};
  var out = [];
  rows.forEach(function (r) {
    if (!r || !r.chatId) return;
    var chatId = String(r.chatId);
    var threadId = (r.isTopic && r.messageThreadId)
      ? Number(r.messageThreadId)
      : null;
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

function findChatTarget_(rows, id) {
  var matches = rows.filter(function (r) {
    return String(r.chatId) === id && !r.isTopic;
  });
  if (matches.length) return matches;
  return [{
    chatId: id,
    threadId: null,
    type: id.indexOf("-") === 0 ? "supergroup" : "private",
    label: id
  }];
}

function findTopicTarget_(rows, id, thread) {
  var matches = rows.filter(function (r) {
    return String(r.chatId) === id && Number(r.threadId) === thread;
  });
  if (matches.length) return matches;
  return [{
    chatId: id,
    threadId: thread,
    type: "supergroup",
    label: id + "#" + thread
  }];
}

function addGroupBaseTargets_(base, rows, seenGroups, requireTopic) {
  rows.forEach(function (r) {
    var isGroup = r.type !== "private";
    var shouldAdd = requireTopic
      ? (isGroup && r.isTopic && !seenGroups[String(r.chatId)])
      : (r.isTopic && !seenGroups[String(r.chatId)]);
    if (!shouldAdd) return;
    seenGroups[String(r.chatId)] = true;
    base.push({
      chatId: String(r.chatId),
      threadId: null,
      type: r.type || "supergroup",
      chatTitle: r.chatTitle || null
    });
  });
  return base;
}

function getSubscribers(scope, targetChatId, targetThreadId) {
  var rows = getKnownSubscribers();

  if (scope === "chat" && targetChatId) {
    var id = String(targetChatId).trim();
    if (!/^-?\d{5,20}$/.test(id)) return [];
    return findChatTarget_(rows, id);
  }
  if (scope === "topic" && targetChatId && targetThreadId) {
    var id2 = String(targetChatId).trim();
    var thread = Number(targetThreadId);
    if (!/^-?\d{5,20}$/.test(id2) || !isFinite(thread) || thread <= 0) {
      return [];
    }
    return findTopicTarget_(rows, id2, thread);
  }

  var v = normalizeScope(scope);
  if (v === "private") {
    return rows.filter(function (r) { return r.type === "private"; });
  }
  if (v === "groups") {
    var base = rows.filter(function (r) { return r.type !== "private"; });
    var seenG = {};
    base.forEach(function (r) {
      if (!r.isTopic) seenG[String(r.chatId)] = true;
    });
    return addGroupBaseTargets_(base, rows, seenG, true);
  }
  if (v === "topics" || v === "group_topic" || v === "group_topics") {
    return rows.filter(function (r) { return !!r.isTopic; });
  }

  var all = rows.slice();
  var seenBase = {};
  all.forEach(function (r) {
    if (!r.isTopic) seenBase[String(r.chatId)] = true;
  });
  return addGroupBaseTargets_(all, rows, seenBase, false);
}

function listBroadcasts(limit) {
  var res = sbSelect(
    "BotBroadcast",
    "select=*&order=updatedAt.desc&limit=" + (limit || 12)
  );
  return (res.ok && Array.isArray(res.data)) ? res.data : [];
}

function getBroadcast(id) {
  var res = sbSelect(
    "BotBroadcast",
    "select=*&id=eq." + encodeURIComponent(id) + "&limit=1"
  );
  return (res.ok && res.data && res.data[0]) ? res.data[0] : null;
}

function saveBroadcast(state) {
  if (!state.title || !state.message) {
    return { ok: false, error: "Judul dan pesan wajib diisi." };
  }
  if ((state.scope === "chat" || state.scope === "topic") &&
      !state.targetChatId) {
    return {
      ok: false,
      error: "Chat/Group ID wajib diisi untuk target ini."
    };
  }
  if (state.scope === "topic" && !state.targetThreadId) {
    return {
      ok: false,
      error: "Topic ID wajib diisi untuk target topik."
    };
  }
  var payload = {
    title: String(state.title).slice(0, 80),
    message: String(state.message).slice(0, 3000),
    ctaUrl: state.ctaUrl || null,
    scope: state.scope || "all",
    targetChatId: (state.scope === "chat" || state.scope === "topic")
      ? state.targetChatId
      : null,
    targetThreadId: state.scope === "topic"
      ? Number(state.targetThreadId)
      : null,
    enabled: true,
    updatedAt: nowIso()
  };
  var res;
  if (state.id) {
    res = sbUpdate(
      "BotBroadcast",
      "id=eq." + encodeURIComponent(state.id),
      payload
    );
  } else {
    res = sbInsert(
      "BotBroadcast",
      [Object.assign({
        id: randomId("bc"),
        createdAt: nowIso(),
        sentCount: 0
      }, payload)],
      false
    );
  }
  if (!res.ok) return { ok: false, error: res.error };
  var row = (Array.isArray(res.data) && res.data[0])
    ? res.data[0]
    : Object.assign({}, payload, { id: state.id });
  return { ok: true, row: row };
}

function deleteBroadcast(id) {
  return sbDelete("BotBroadcast", "id=eq." + encodeURIComponent(id));
}

function bumpBroadcastSent(id, sent) {
  var row = getBroadcast(id);
  if (!row) return;
  sbUpdate(
    "BotBroadcast",
    "id=eq." + encodeURIComponent(id),
    {
      sentCount: Number(row.sentCount || 0) + Number(sent || 0),
      lastSentAt: nowIso(),
      updatedAt: nowIso()
    }
  );
}
