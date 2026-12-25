// Supabase REST helper (service role). Dipakai oleh bot Apps Script.

function sbHeaders(extra) {
  var h = {
    "apikey": CFG.SUPABASE_KEY,
    "Authorization": "Bearer " + CFG.SUPABASE_KEY,
    "Content-Type": "application/json"
  };
  if (extra) {
    Object.keys(extra).forEach(function (k) { h[k] = extra[k]; });
  }
  return h;
}

function sbUrl(path) {
  return String(CFG.SUPABASE_URL || "").replace(/\/+$/, "") + path;
}

function sbRequest(method, path, options) {
  options = options || {};
  var res = { ok: false, status: 0, data: null, error: null, text: "" };
  if (!CFG.SUPABASE_URL || !CFG.SUPABASE_KEY) {
    res.error = "Supabase belum dikonfigurasi (SUPABASE_URL / SUPABASE_SERVICE_ROLE_KEY).";
    return res;
  }
  try {
    var fetchOptions = {
      method: method,
      headers: sbHeaders(options.headers || null),
      muteHttpExceptions: true
    };
    if (options.payload !== undefined) {
      fetchOptions.payload = typeof options.payload === "string" ? options.payload : JSON.stringify(options.payload);
    }
    var http = UrlFetchApp.fetch(sbUrl(path), fetchOptions);
    res.status = Number(http.getResponseCode()) || 0;
    res.text = http.getContentText() || "";
    res.ok = res.status >= 200 && res.status < 300;
    if (res.text) {
      try { res.data = JSON.parse(res.text); } catch (e) { res.data = res.text; }
    }
    if (!res.ok) {
      var d = res.data || {};
      var msg = d.message || d.error_description || d.error ||
        d.hint || res.text || ("HTTP " + res.status);
      res.error = String(msg);
    }
  } catch (e) {
    res.error = String(e && e.message ? e.message : e);
  }
  return res;
}

function sbSelect(table, query) {
  // query contoh: "select=*&id=eq.default&limit=1"
  var q = query || "select=*";
  return sbRequest("get", "/rest/v1/" + encodeURIComponent(table) + "?" + q, {
    headers: { "Prefer": "return=representation" }
  });
}

function sbInsert(table, rows, upsert) {
  var prefer = upsert
    ? "resolution=merge-duplicates,return=representation"
    : "return=representation";
  return sbRequest("post", "/rest/v1/" + encodeURIComponent(table), {
    headers: { "Prefer": prefer },
    payload: rows
  });
}

function sbUpsert(table, rows, onConflict) {
  var path = "/rest/v1/" + encodeURIComponent(table);
  if (onConflict) path += "?on_conflict=" + encodeURIComponent(onConflict);
  return sbRequest("post", path, {
    headers: { "Prefer": "resolution=merge-duplicates,return=representation" },
    payload: rows
  });
}

function sbUpdate(table, query, patch) {
  return sbRequest("patch", "/rest/v1/" + encodeURIComponent(table) + "?" + (query || ""), {
    headers: { "Prefer": "return=representation" },
    payload: patch
  });
}

function sbDelete(table, query) {
  return sbRequest("delete", "/rest/v1/" + encodeURIComponent(table) + "?" + (query || ""), {
    headers: { "Prefer": "return=representation" }
  });
}

function sbRpc(fnName, payload) {
  return sbRequest("post", "/rest/v1/rpc/" + encodeURIComponent(fnName), { payload: payload || {} });
}

function sbStorageUpload(bucket, path, blob, upsert) {
  var res = { ok: false, status: 0, error: null, publicUrl: null };
  if (!CFG.SUPABASE_URL || !CFG.SUPABASE_KEY) {
    res.error = "Supabase belum dikonfigurasi.";
    return res;
  }
  try {
    var safePath = path.split("/").map(encodeURIComponent).join("/");
    var url = sbUrl(
      "/storage/v1/object/" + encodeURIComponent(bucket) + "/" + safePath
    );
    var http = UrlFetchApp.fetch(url, {
      method: "post",
      headers: {
        "apikey": CFG.SUPABASE_KEY,
        "Authorization": "Bearer " + CFG.SUPABASE_KEY,
        "Content-Type": blob.getContentType() || "application/octet-stream",
        "x-upsert": upsert ? "true" : "false"
      },
      payload: blob.getBytes(),
      muteHttpExceptions: true
    });
    res.status = Number(http.getResponseCode()) || 0;
    res.ok = res.status >= 200 && res.status < 300;
    var text = http.getContentText() || "";
    if (!res.ok) {
      res.error = text || ("HTTP " + res.status);
      return res;
    }
    res.publicUrl = sbUrl(
      "/storage/v1/object/public/" + encodeURIComponent(bucket) + "/" +
        safePath
    );
  } catch (e) {
    res.error = String(e && e.message ? e.message : e);
  }
  return res;
}

function sbEnsureBucket(bucket) {
  // best-effort; service role dapat membuat bucket
  var list = sbRequest("get", "/storage/v1/bucket", {});
  if (list.ok && Array.isArray(list.data)) {
    for (var i = 0; i < list.data.length; i++) {
      if (list.data[i] && list.data[i].name === bucket) return { ok: true };
    }
  }
  var create = sbRequest("post", "/storage/v1/bucket", {
    payload: { id: bucket, name: bucket, public: true }
  });
  if (create.ok) return { ok: true };
  // mungkin sudah ada / tidak punya izin list; abaikan
  return { ok: true, warning: create.error };
}
