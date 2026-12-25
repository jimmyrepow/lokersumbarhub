// Keyboard Telegram (reply dan inline).

function replyAdmin() {
  return {
    keyboard: [
      [{ text: "🏠 Menu" }, { text: "📣 Promosi" }, { text: "📢 Siaran" }],
      [{ text: "👤 Admin" }, { text: "🧵 Topik" }, { text: "🆔 Chat ID" }]
    ],
    resize_keyboard: true
  };
}

function replyPublic() {
  return {
    keyboard: [[{ text: "💬 Konsultasi" }, { text: "🆔 Chat ID" }]],
    resize_keyboard: true
  };
}

function ik(rows) {
  return { inline_keyboard: rows };
}

function backKeyboard(includeCancel) {
  var rows = [[{ text: "🏠 Menu Utama", callback_data: "m:home" }]];
  if (includeCancel) {
    rows.push([{ text: "❌ Batal", callback_data: "x:cancel" }]);
  }
  return ik(rows);
}

function publicPromoKeyboard(promo) {
  var ch = promoChannels(promo);
  var rows = [];
  rows.push([{
    text: "💬 Chat WhatsApp Admin",
    url: whatsappLink(ch.whatsapp)
  }]);
  rows.push([{
    text: "📷 Instagram " + instagramHandleFromUrl(ch.instagramUrl),
    url: ch.instagramUrl
  }]);
  rows.push([{ text: "🆔 Chat ID Saya", callback_data: "c:chatid" }]);
  if (ch.ctaUrl) rows.push([{ text: "🔗 Buka Link", url: ch.ctaUrl }]);
  return ik(rows);
}

function menuKeyboard() {
  var rows = [
    [
      { text: "📣 Promosi", callback_data: "p:home" },
      { text: "📢 Broadcast", callback_data: "b:home" }
    ],
    [
      { text: "👤 Admin Bot", callback_data: "a:home" },
      { text: "🧵 Topik", callback_data: "top:home" }
    ],
    [
      { text: "📩 Lead", callback_data: "l:home" },
      { text: "📝 Review", callback_data: "r:home" },
      { text: "⭐ Testimoni", callback_data: "t:home" }
    ],
    [
      { text: "📝 Buat Request", callback_data: "act:request" },
      { text: "🆔 Chat ID", callback_data: "c:chatid" }
    ]
  ];
  var webPath = CFG.PROFILE_PATH === "/tugaskawan"
    ? "/tugaskawan/#konsultasi"
    : CFG.PROFILE_PATH;
  var web = siteUrlForTelegram(webPath);
  if (web) rows.push([{ text: "🌐 Buka Website", url: web }]);
  rows.push([{ text: "❌ Tutup Menu", callback_data: "x:close" }]);
  return ik(rows);
}

function promoMenuKeyboard(promo) {
  var autoOn = !!promo.autoBroadcastEnabled;
  var time = promo.autoBroadcastTime || "12:00";
  var autoLabel = autoOn
    ? "⏰ Auto Harian: ON (" + time + " WIB)"
    : "⏰ Auto Harian: OFF";
  return ik([
    [{ text: "👁 Pratinjau /start", callback_data: "p:preview" }],
    [
      { text: "✏️ Ubah Teks", callback_data: "act:promo_text" },
      { text: "🔗 Atur Tombol CTA", callback_data: "act:promo_url" }
    ],
    [
      { text: "📱 Atur WhatsApp", callback_data: "act:promo_wa" },
      { text: "📷 Atur Instagram", callback_data: "act:promo_ig" }
    ],
    [{
      text: promo.enabled ? "🔕 Nonaktifkan" : "🔔 Aktifkan",
      callback_data: promo.enabled ? "p:off" : "p:on"
    }],
    [{ text: autoLabel, callback_data: "p:auto_toggle" }],
    [{ text: "🕛 Atur Jam Auto (" + time + ")", callback_data: "act:promo_auto_time" }],
    [{ text: "📢 Siarkan Promo /start", callback_data: "p:broadcast_confirm" }],
    [{ text: "🏠 Menu Utama", callback_data: "m:home" }]
  ]);
}

var SCOPE_LABELS = {
  all: "Semua chat, grup & topik",
  private: "Hanya chat privat (DM)",
  groups: "Semua grup & topik (tanpa DM)",
  topics: "Hanya topik grup",
  chat: "Satu chat/group",
  topic: "Satu topik tertentu"
};
