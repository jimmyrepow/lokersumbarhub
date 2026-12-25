// Akses data Supabase: review request, testimoni, dan lead.

function createReviewRequest(clientName, contact) {
  var token = Utilities.getUuid().replace(/-/g, "") +
    Utilities.getUuid().replace(/-/g, "").slice(0, 8);
  var message = "Halo " + clientName +
    "! Boleh minta review singkat untuk layanan " + CFG.SHORT_BRAND +
    "? Terima kasih 🙏";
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
  var res = sbSelect(
    "ReviewRequest",
    "select=id,clientName,status,token&id=eq." +
      encodeURIComponent(id) +
      "&limit=1"
  );
  return (res.ok && res.data && res.data[0]) ? res.data[0] : null;
}

function markReviewRequestReplied(id) {
  sbUpdate(
    "ReviewRequest",
    "id=eq." + encodeURIComponent(id),
    { status: "REPLIED", respondedAt: nowIso(), updatedAt: nowIso() }
  );
}

function insertTestimonial(payload) {
  return sbInsert(
    "Testimonial",
    [Object.assign({
      id: randomId("tes"),
      createdAt: nowIso(),
      updatedAt: nowIso()
    }, payload)],
    false
  );
}

function leadsText(args) {
  var limit = Math.max(1, Math.min(20, Number((args && args[0]) || 5)));
  var res = sbSelect(
    "Lead",
    "select=id,detail,status,createdAt&order=createdAt.desc&limit=" + limit
  );
  if (!res.ok) return "Gagal memuat lead: " + res.error;
  var data = res.data || [];
  if (!data.length) return "Belum ada lead.";
  var lines = data.map(function (lead, idx) {
    var date = lead.createdAt
      ? Utilities.formatDate(
          new Date(lead.createdAt),
          "Asia/Jakarta",
          "dd/MM/yyyy HH:mm"
        )
      : "-";
    var detail = String(lead.detail || "");
    if (detail.length > 220) detail = detail.slice(0, 220) + "...";
    return (idx + 1) + ". [" + (lead.status || "NEW") + "] " +
      date + "\n" + escapeHtml(detail);
  });
  return "📩 " + data.length + " lead terbaru:\n\n" + lines.join("\n\n");
}

function testimonialsText(args) {
  var limit = Math.max(1, Math.min(20, Number((args && args[0]) || 5)));
  var res = sbSelect(
    "Testimonial",
    "select=id,clientName,rating,content,published&order=createdAt.desc" +
      "&limit=" + limit
  );
  if (!res.ok) return "Gagal memuat testimoni: " + res.error;
  var data = res.data || [];
  if (!data.length) return "Belum ada testimoni.";
  var lines = data.map(function (item, idx) {
    var status = item.published ? "tayang" : "tersembunyi";
    var content = escapeHtml(String(item.content || "").slice(0, 200));
    return (idx + 1) + ". " + escapeHtml(item.clientName) +
      " (" + item.rating + "/5, " + status + ")\n" + content;
  });
  return "⭐ " + data.length + " testimoni terbaru:\n\n" + lines.join("\n\n");
}

function reviewsText() {
  var res = sbSelect(
    "ReviewRequest",
    "select=id,token,clientName,contact,channel,status" +
      "&order=createdAt.desc&limit=20"
  );
  if (!res.ok) return "Gagal memuat review: " + res.error;
  var data = res.data || [];
  if (!data.length) return "Belum ada permintaan review.";
  var lines = data.map(function (item, idx) {
    var path = "/tugaskawan/review/" + item.token;
    var link = siteUrlForTelegram(path) || (CFG.SITE_URL + path);
    return (idx + 1) + ". " + escapeHtml(item.clientName) +
      " • " + item.channel + " • " + item.status +
      "\nTautan: " + link + "\nID: " + item.id;
  });
  return "📝 Permintaan review:\n\n" + lines.join("\n\n");
}
