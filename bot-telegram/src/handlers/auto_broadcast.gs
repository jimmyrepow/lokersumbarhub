// Auto-broadcast harian (trigger Apps Script).

function wibNow_() {
  var now = new Date();
  return {
    date: Utilities.formatDate(now, "Asia/Jakarta", "yyyy-MM-dd"),
    time: Utilities.formatDate(now, "Asia/Jakarta", "HH:mm")
  };
}

function normalizeHhmm_(value) {
  var m = /^([01]\d|2[0-3]):([0-5]\d)$/.exec(String(value || "").trim());
  if (!m) return null;
  return {
    text: m[1] + ":" + m[2],
    minutes: Number(m[1]) * 60 + Number(m[2])
  };
}

function hhmmToMinutes_(value) {
  var m = /^([01]\d|2[0-3]):([0-5]\d)$/.exec(String(value || "").trim());
  return m ? (Number(m[1]) * 60 + Number(m[2])) : null;
}

function promoBroadcastPayload_(basePromo, template) {
  if (!template) return basePromo;
  var staleMessage = isStalePromoForProfile_(template.message, CFG.PROFILE);
  var staleCta = String(CFG.PROFILE || "").toLowerCase() === "tugaskawan"
    && /lokersumbarhub|kawannugas\.id/i.test(String(template.ctaUrl || ""));
  return {
    message: staleMessage ? basePromo.message : (template.message || basePromo.message),
    ctaUrl: staleCta ? basePromo.ctaUrl : (template.ctaUrl || null),
    instagramUrl: basePromo.instagramUrl || CFG.DEFAULT_INSTAGRAM_URL,
    whatsapp: basePromo.whatsapp || CFG.DEFAULT_WHATSAPP,
    enabled: true,
    title: template.title
  };
}

function autoBroadcastTick() {
  cleanupExtraTriggersOnce_();
  var lock = LockService.getScriptLock();
  try {
    if (!lock.tryLock(5000)) return { ok: true, skipped: "locked" };
  } catch (e) {
    return { ok: false, error: "lock:" + e };
  }
  try {
    var promo = getPromo();
    if (!promo) return { ok: true, skipped: "no_promo" };

    var targetTime = normalizeHhmm_(promo.autoBroadcastTime || "16:00");
    if (!targetTime) return { ok: false, error: "invalid_time" };

    try {
      ensureDailyTriggerTime_(targetTime.text);
    } catch (eMove) {
      Logger.log("ensureDailyTriggerTime_ error: " + eMove);
    }

    var now = wibNow_();
    var nowMinutes = hhmmToMinutes_(now.time);
    if (nowMinutes + 20 < targetTime.minutes) {
      return {
        ok: true,
        skipped: "not_time",
        now: now.time,
        target: targetTime.text
      };
    }
    if (!promo.autoBroadcastEnabled) {
      return { ok: true, skipped: "disabled" };
    }
    if (String(promo.autoBroadcastLastDate || "") === now.date) {
      return { ok: true, skipped: "already_sent_today" };
    }
    var props = PropertiesService.getScriptProperties();
    if (String(props.getProperty("AUTO_BROADCAST_LAST_DATE") || "") === now.date) {
      return { ok: true, skipped: "already_sent_today_props" };
    }

    var template = null;
    if (promo.autoBroadcastTemplateId) {
      template = getBroadcast(String(promo.autoBroadcastTemplateId));
      if (!template) template = null;
    }

    var scope = (template && template.scope) || "groups";
    var targets = getTargets(
      scope,
      template && template.targetChatId,
      template && template.targetThreadId
    );
    var promoPayload = promoBroadcastPayload_(promo, template);

    props.setProperty("AUTO_BROADCAST_LAST_DATE", now.date);
    upsertPromo({ autoBroadcastLastDate: now.date });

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
        var text = promoPayload.enabled === false
          ? "Halo! 👋 Untuk konsultasi & pemesanan, silakan buka tautan di bawah."
          : promoPayload.message;
        var res = send(targetCtx, text, {
          reply_markup: publicPromoKeyboard(promoPayload)
        });
        if (res && res.ok) {
          sent++;
        } else {
          failed++;
          if (errors.length < 5) {
            var label = target.chatId +
              (target.threadId ? "#" + target.threadId : "");
            var reason = res && (res.desc || res.error || "gagal");
            errors.push(label + ": " + reason);
          }
        }
      } catch (err) {
        failed++;
        if (errors.length < 5) errors.push(target.chatId + ": " + err);
      }
      Utilities.sleep(60);
    });

    if (template && template.id) bumpBroadcastSent(template.id, sent);

    Logger.log(
      "autoBroadcastTick sent=" + sent + " failed=" + failed +
        " total=" + targets.length + " date=" + now.date +
        " time=" + now.time
    );
    return {
      ok: true,
      sent: sent,
      failed: failed,
      total: targets.length,
      date: now.date,
      time: now.time,
      errors: errors
    };
  } catch (err) {
    Logger.log("autoBroadcastTick error: " + err);
    return {
      ok: false,
      error: String(err && err.message ? err.message : err)
    };
  } finally {
    try {
      lock.releaseLock();
    } catch (e2) {}
  }
}
