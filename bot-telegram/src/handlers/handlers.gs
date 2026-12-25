// Handler konten: lead, testimoni, review, request, dan foto review.

function handleLeads(ctx, args) {
  send(ctx, leadsText(args || ["5"]), { reply_markup: backKeyboard(false) });
}

function handleTestimonials(ctx, args) {
  send(
    ctx,
    testimonialsText(args || ["5"]),
    { reply_markup: backKeyboard(false) }
  );
}

function handleReviews(ctx) {
  send(ctx, reviewsText(), { reply_markup: backKeyboard(false) });
}

function handleRequest(ctx, text) {
  var rest = String(text || "").replace(/^\/request\s*/i, "").trim();
  var parts = rest.split("|");
  var clientName = String(parts[0] || "").trim();
  var contact = parts.slice(1).join("|").trim();
  if (!clientName || !contact) {
    send(ctx, "Format: /request Nama Klien | Kontak (WA/IG/Telegram)");
    return;
  }
  var created = createReviewRequest(clientName, contact);
  if (!created.ok) {
    send(ctx, "Gagal membuat permintaan review: " + created.error);
    return;
  }
  var row = created.row || {};
  setPendingReview(ctx.chatId, row.id);
  var path = "/tugaskawan/review/" + row.token;
  var link = siteUrlForTelegram(path) || (CFG.SITE_URL + path);
  send(ctx, [
    "✅ Permintaan review untuk " + clientName + " dibuat.",
    "Tautan: " + link,
    "",
    "Kirim tautan ini ke klien, atau balas pesan bot ini dengan foto + " +
      "caption review untuk langsung menyimpannya."
  ].join("\n"), { reply_markup: backKeyboard(false) });
}

function handlePhotoReview(msg, ctx) {
  var reviewId = getPendingReview(ctx.chatId);
  if (!reviewId) return false;
  var caption = String(msg.caption || "").trim();
  if (caption.length < 10) {
    send(
      ctx,
      "Caption review minimal 10 karakter. Kirim ulang foto dengan caption " +
        "berisi review."
    );
    return true;
  }
  var request = getReviewRequest(reviewId);
  if (!request) {
    clearPendingReview(ctx.chatId);
    send(ctx, "Permintaan review tidak ditemukan.");
    return true;
  }
  if (request.status === "REPLIED") {
    clearPendingReview(ctx.chatId);
    send(ctx, "Review untuk permintaan ini sudah diterima.");
    return true;
  }
  var photos = msg.photo || [];
  var fileId = photos[photos.length - 1] &&
    photos[photos.length - 1].file_id;
  if (!fileId) {
    send(ctx, "Foto tidak terbaca.");
    return true;
  }
  var fileInfo = tgGetFile(fileId);
  if (!fileInfo.ok || !fileInfo.result || !fileInfo.result.file_path) {
    send(ctx, "Gagal mengambil file Telegram.");
    return true;
  }

  var fileUrl = "https://api.telegram.org/file/bot" + CFG.TOKEN +
    "/" + fileInfo.result.file_path;
  var download = UrlFetchApp.fetch(fileUrl, { muteHttpExceptions: true });
  if (download.getResponseCode() >= 300) {
    send(ctx, "Gagal mengunduh foto dari Telegram.");
    return true;
  }
  var blob = download.getBlob()
    .setName("review.jpg")
    .setContentTypeFromExtension();
  if (!blob.getContentType()) blob.setContentType("image/jpeg");

  sbEnsureBucket(CFG.BUCKET);
  var stamp = Utilities.formatDate(new Date(), "UTC", "yyyyMMdd-HHmmss");
  var path = "telegram/" + stamp + "-" +
    Utilities.getUuid().slice(0, 8) + ".jpg";
  var upload = sbStorageUpload(CFG.BUCKET, path, blob, false);
  if (!upload.ok) {
    send(ctx, "Gagal mengunggah foto: " + upload.error);
    return true;
  }

  var ins = insertTestimonial({
    clientName: request.clientName,
    content: caption.slice(0, 2000),
    rating: 5,
    photoUrl: upload.publicUrl,
    published: true,
    source: "telegram"
  });
  if (!ins.ok) {
    send(ctx, "Gagal menyimpan testimoni: " + ins.error);
    return true;
  }

  markReviewRequestReplied(reviewId);
  clearPendingReview(ctx.chatId);
  send(ctx, "⭐ Testimoni + foto berhasil disimpan dan ditayangkan di website.");
  return true;
}
