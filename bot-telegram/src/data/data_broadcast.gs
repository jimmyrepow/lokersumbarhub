// Akses data Supabase: subscriber, target broadcast, dan template siaran.

function listSubscribers(limit) {
  var query = "select=key,chatId,messageThreadId,isTopic,chatTitle," +
    "firstName,username,type,lastSeenAt&order=lastSeenAt.desc&limit=" +
    (limit || 40);
  var res = sbSelect("BotSubscriber", query);
  return (res.ok && Array.isArray(res.data)) ? res.data : [];
}

function normalizeSubscriberThreadId_(rawThread, isTopic, chatId) {
  if (!isTopic || !rawThread) return null;
  var thread = Number(rawThread);
  if (!isFinite(thread) || thread <= 1) return null;
  // message_thread_id hanya bermakna untuk grup/supergroup (ID negatif).
  if (String(chatId).indexOf("-") !== 0) return null;
  return thread;
}

function dedupeTargets_(list) {
  var seen = {};
  var out = [];
  (list || []).forEach(function (t) {
    if (!t || !t.chatId) return;
    var key = String(t.chatId) + ":" + (t.threadId || 0);
    if (seen[key]) return;
    seen[key] = true;
    out.push(t);
  });
  return out;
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
    var type = r.type || (chatId.indexOf("-") === 0 ? "supergroup" : "private");
    var threadId = type === "private"
      ? null
      : normalizeSubscriberThreadId_(r.messageThreadId, r.isTopic, chatId);
    var key = chatId + ":" + (threadId || 0);
    if (seen[key]) return;
    seen[key] = true;
    out.push({
      chatId: chatId,
      threadId: threadId,
      isTopic: !!threadId,
      type: type,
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
  if (matches.length) return dedupeTargets_(matches);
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
  if (matches.length) return dedupeTargets_(matches);
  return [{
    chatId: id,
    threadId: thread,
    type: "supergroup",
    label: id + "#" + thread
  }];
}

function groupBaseTargets_(rows, onlyGroupsWithTopics) {
  var groupsWithTopics = {};
  rows.forEach(function (r) {
    if (r.type !== "private" && r.isTopic) {
      groupsWithTopics[String(r.chatId)] = r;
    }
  });
  var seen = {};
  var out = [];
  rows.forEach(function (r) {
    if (r.type === "private" || r.isTopic) return;
    var chatId = String(r.chatId);
    if (onlyGroupsWithTopics && !groupsWithTopics[chatId]) return;
    if (seen[chatId]) return;
    seen[chatId] = true;
    out.push({
      chatId: chatId,
      threadId: null,
      isTopic: false,
      type: r.type || "supergroup",
      chatTitle: r.chatTitle || null,
      firstName: r.firstName || null,
      username: r.username || null,
      lastSeenAt: r.lastSeenAt || null
    });
  });
  Object.keys(groupsWithTopics).forEach(function (chatId) {
    if (seen[chatId]) return;
    seen[chatId] = true;
    var sample = groupsWithTopics[chatId];
    out.push({
      chatId: chatId,
      threadId: null,
      isTopic: false,
      type: sample.type || "supergroup",
      chatTitle: sample.chatTitle || null,
      firstName: null,
      username: null,
      lastSeenAt: sample.lastSeenAt || null
    });
  });
  return out;
}

function groupTargets_(rows) {
  var out = groupBaseTargets_(rows, false);
  rows.forEach(function (r) {
    if (r.type !== "private" && r.isTopic) out.push(r);
  });
  return dedupeTargets_(out);
}

function topicTargets_(rows) {
  // General topic (ID 1) dikirim lewat target grup tanpa message_thread_id.
  var out = groupBaseTargets_(rows, true);
  rows.forEach(function (r) {
    if (r.isTopic) out.push(r);
  });
  return dedupeTargets_(out);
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
    // Topic General (1) = kirim ke grup tanpa message_thread_id.
    if (thread <= 1) return findChatTarget_(rows, id2);
    return findTopicTarget_(rows, id2, thread);
  }

  var v = normalizeScope(scope);
  if (v === "private") {
    return dedupeTargets_(rows.filter(function (r) {
      return r.type === "private";
    }));
  }
  if (v === "groups") {
    return groupTargets_(rows);
  }
  if (v === "topics" || v === "group_topic" || v === "group_topics") {
    return topicTargets_(rows);
  }

  return dedupeTargets_(
    rows.filter(function (r) { return r.type === "private"; })
      .concat(groupTargets_(rows))
  );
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
