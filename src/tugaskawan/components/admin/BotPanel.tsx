"use client";
import { useEffect, useState } from "react";
import { site } from "@/tugaskawan/config/site";
import { readClientJson, safeFetch } from "@/tugaskawan/lib/http/client";
import type { AdminBotBroadcast, AdminBotSettings } from "@/tugaskawan/types/admin";

const EMPTY_BROADCAST = {
  title: "",
  message: "",
  ctaUrl: "",
  scope: "all" as AdminBotBroadcast["scope"],
  targetChatId: "",
  targetThreadId: "",
  enabled: true,
};

export function BotPanel({
  settings,
  onRefresh,
  onMessage,
}: {
  settings: AdminBotSettings;
  onRefresh: () => Promise<void>;
  onMessage: (msg: string, type: "ok" | "err") => void;
}) {
  const [message, setMessage] = useState(settings.promo.message);
  const [ctaUrl, setCtaUrl] = useState(settings.promo.ctaUrl || "");
  const [instagramUrl, setInstagramUrl] = useState(settings.promo.instagramUrl || "");
  const [whatsapp, setWhatsapp] = useState(settings.promo.whatsapp || "");
  const [enabled, setEnabled] = useState(settings.promo.enabled);
  const [autoBroadcastEnabled, setAutoBroadcastEnabled] = useState(settings.promo.autoBroadcastEnabled ?? false);
  const [autoBroadcastTime, setAutoBroadcastTime] = useState(settings.promo.autoBroadcastTime || "16:00");
  const [autoBroadcastTemplateId, setAutoBroadcastTemplateId] = useState(settings.promo.autoBroadcastTemplateId || "");
  const [saving, setSaving] = useState(false);
  const [sending, setSending] = useState<null | "test" | "broadcast">(null);
  const [adminInput, setAdminInput] = useState("");
  const [adminLabel, setAdminLabel] = useState("");
  const [addingAdmin, setAddingAdmin] = useState(false);
  const [editingAdminId, setEditingAdminId] = useState<string | null>(null);
  const [broadcastForm, setBroadcastForm] = useState(EMPTY_BROADCAST);
  const [editingBroadcastId, setEditingBroadcastId] = useState<string | null>(null);
  const [savingBroadcast, setSavingBroadcast] = useState(false);
  const [sendingBroadcastId, setSendingBroadcastId] = useState<string | null>(null);

  useEffect(() => {
    setMessage(settings.promo.message);
    setCtaUrl(settings.promo.ctaUrl || "");
    setInstagramUrl(settings.promo.instagramUrl || "");
    setWhatsapp(settings.promo.whatsapp || "");
    setEnabled(settings.promo.enabled);
    setAutoBroadcastEnabled(settings.promo.autoBroadcastEnabled ?? false);
    setAutoBroadcastTime(settings.promo.autoBroadcastTime || "16:00");
    setAutoBroadcastTemplateId(settings.promo.autoBroadcastTemplateId || "");
  }, [
    settings.promo.updatedAt,
    settings.promo.message,
    settings.promo.ctaUrl,
    settings.promo.instagramUrl,
    settings.promo.whatsapp,
    settings.promo.enabled,
    settings.promo.autoBroadcastEnabled,
    settings.promo.autoBroadcastTime,
    settings.promo.autoBroadcastTemplateId,
  ]);

  async function savePromo(event: React.FormEvent) {
    event.preventDefault();
    setSaving(true);
    try {
      const response = await safeFetch("/api/tugaskawan/admin/bot", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message, ctaUrl, instagramUrl, whatsapp, enabled, autoBroadcastEnabled, autoBroadcastTime, autoBroadcastTemplateId: autoBroadcastTemplateId || null }),
      });
      const data = await readClientJson<{
        ok: boolean;
        error?: string;
        scheduleSync?: { ok: boolean; moved?: boolean };
      }>(response);
      if (!response || !response.ok || !data?.ok) {
        onMessage(data?.error || "Gagal menyimpan promosi.", "err");
        return;
      }
      const syncNote = data.scheduleSync?.ok
        ? data.scheduleSync.moved ? " · jadwal trigger disesuaikan" : " · jadwal trigger sudah sesuai"
        : " · trigger menyusul pada tick berikutnya";
      onMessage(`Pesan promosi bot diperbarui${syncNote}.`, "ok");
      await onRefresh();
    } finally {
      setSaving(false);
    }
  }

  async function sendAction(action: "test" | "broadcast") {
    if (action === "broadcast" && !window.confirm(`Kirim promo ke ${settings.subscriberCount} target (termasuk tiap topik grup)?`)) {
      return;
    }
    setSending(action);
    try {
      const response = await safeFetch("/api/tugaskawan/admin/bot", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action }),
      });
      const data = await readClientJson<{ ok: boolean; error?: string; sent?: number; failed?: number; total?: number }>(response);
      if (!response || !response.ok || !data?.ok) {
        onMessage(data?.error || "Gagal mengirim promosi.", "err");
        return;
      }
      onMessage(
        action === "test"
          ? `Contoh promo terkirim ke ${data.sent}/${data.total} chat admin.`
          : `Siaran selesai: ${data.sent ?? 0} berhasil, ${data.failed ?? 0} gagal dari ${data.total ?? 0} target.`,
        "ok",
      );
    } finally {
      setSending(null);
    }
  }

  async function saveBroadcast(event: React.FormEvent, alsoSend = false) {
    event.preventDefault();
    setSavingBroadcast(true);
    try {
      const payload = {
        ...(editingBroadcastId ? { id: editingBroadcastId } : {}),
        title: broadcastForm.title,
        message: broadcastForm.message,
        ctaUrl: broadcastForm.ctaUrl,
        scope: broadcastForm.scope,
        targetChatId: broadcastForm.targetChatId,
        targetThreadId: broadcastForm.targetThreadId ? Number(broadcastForm.targetThreadId) : null,
        enabled: broadcastForm.enabled,
      };
      const response = await safeFetch("/api/tugaskawan/admin/bot/broadcasts", {
        method: editingBroadcastId ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await readClientJson<{ ok: boolean; error?: string; broadcast?: AdminBotBroadcast }>(response);
      if (!response || !response.ok || !data?.ok) {
        onMessage(data?.error || "Gagal menyimpan template broadcast.", "err");
        return;
      }
      onMessage(`Template "${payload.title}" tersimpan.`, "ok");
      setBroadcastForm(EMPTY_BROADCAST);
      setEditingBroadcastId(null);
      await onRefresh();
      if (alsoSend && data.broadcast) await sendBroadcast(data.broadcast.id, data.broadcast.title);
    } finally {
      setSavingBroadcast(false);
    }
  }

  async function sendBroadcast(id: string, title: string) {
    if (!window.confirm(`Kirim broadcast "${title}" sekarang?`)) return;
    setSendingBroadcastId(id);
    try {
      const response = await safeFetch("/api/tugaskawan/admin/bot/broadcasts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "send", id }),
      });
      const data = await readClientJson<{ ok: boolean; error?: string; sent?: number; failed?: number; total?: number }>(response);
      if (!response || !response.ok || !data?.ok) {
        onMessage(data?.error || "Gagal mengirim broadcast.", "err");
        return;
      }
      onMessage(`Broadcast "${title}": ${data.sent ?? 0} berhasil, ${data.failed ?? 0} gagal dari ${data.total ?? 0} target.`, "ok");
      await onRefresh();
    } finally {
      setSendingBroadcastId(null);
    }
  }

  async function deleteBroadcast(id: string, title: string) {
    if (!window.confirm(`Hapus template broadcast "${title}"?`)) return;
    const response = await safeFetch("/api/tugaskawan/admin/bot/broadcasts", {
      method: "DELETE",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id }),
    });
    if (!response || !response.ok) {
      onMessage("Gagal menghapus template broadcast.", "err");
      return;
    }
    onMessage("Template broadcast dihapus.", "ok");
    if (editingBroadcastId === id) {
      setEditingBroadcastId(null);
      setBroadcastForm(EMPTY_BROADCAST);
    }
    await onRefresh();
  }

  async function addAdmin(event: React.FormEvent) {
    event.preventDefault();
    setAddingAdmin(true);
    try {
      const clean = adminInput.trim().replace(/^@/, "");
      const isId = /^\d{5,20}$/.test(clean);
      const response = await safeFetch("/api/tugaskawan/admin/bot/admins", {
        method: editingAdminId ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(
          editingAdminId
            ? {
                id: editingAdminId,
                ...(isId ? { chatId: clean } : { username: clean }),
                label: adminLabel,
              }
            : {
                ...(isId ? { chatId: clean } : { username: clean }),
                label: adminLabel,
              },
        ),
      });
      const data = await readClientJson<{ ok: boolean; error?: string }>(response);
      if (!response || !response.ok || !data?.ok) {
        onMessage(data?.error || (editingAdminId ? "Gagal mengubah admin bot." : "Gagal menambah admin bot."), "err");
        return;
      }
      setAdminInput("");
      setAdminLabel("");
      setEditingAdminId(null);
      onMessage(editingAdminId ? "Admin bot diperbarui di database." : "Admin bot tersimpan di database.", "ok");
      await onRefresh();
    } finally {
      setAddingAdmin(false);
    }
  }

  async function removeAdmin(id: string, label: string) {
    if (!window.confirm(`Hapus admin bot "${label}" dari database?`)) return;
    const response = await safeFetch("/api/tugaskawan/admin/bot/admins", {
      method: "DELETE",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id }),
    });
    if (!response || !response.ok) {
      onMessage("Gagal menghapus admin bot.", "err");
      return;
    }
    onMessage("Admin bot dihapus dari database.", "ok");
    await onRefresh();
  }

  const scopeLabel: Record<string, string> = {
    all: "Semua chat, grup & topik",
    private: "Chat privat (DM)",
    groups: "Grup biasa",
    topics: "Topik grup",
    chat: "Satu chat/group",
    topic: "Satu topik",
  };

  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-5">
        <div className="card p-5">
          <p className="text-[12px] font-semibold text-[#6a7687]">Token bot</p>
          <p className="mt-1 font-bold text-brand-navy">
            {settings.status.tokenConfigured ? "Terhubung ✅" : "Belum diisi ⚠️"}
          </p>
        </div>
        <div className="card p-5">
          <p className="text-[12px] font-semibold text-[#6a7687]">Admin (database)</p>
          <p className="mt-1 font-bold text-brand-navy">{settings.admins.length} akun</p>
        </div>
        <div className="card p-5">
          <p className="text-[12px] font-semibold text-[#6a7687]">Target total</p>
          <p className="mt-1 font-bold text-brand-navy">{settings.subscriberCount} target</p>
        </div>
        <div className="card p-5">
          <p className="text-[12px] font-semibold text-[#6a7687]">Grup biasa</p>
          <p className="mt-1 font-bold text-brand-navy">{settings.groupCount} grup</p>
        </div>
        <div className="card p-5">
          <p className="text-[12px] font-semibold text-[#6a7687]">Topik grup</p>
          <p className="mt-1 font-bold text-brand-navy">{settings.topicCount} topik</p>
        </div>
      </div>

      <form onSubmit={savePromo} className="card space-y-4 p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="font-display text-xl font-bold text-brand-navy">Pesan Promosi /start</h2>
          <span className="rounded-full bg-[#f7ebd2] px-3 py-1 text-[11px] font-semibold text-[#8a6a2a]">
            {enabled ? "Aktif" : "Nonaktif"}
          </span>
        </div>
        <div>
          <label className="label" htmlFor="bot-promo-message">Isi pesan *</label>
          <textarea
            id="bot-promo-message"
            className="input min-h-[180px] font-sans text-[14px] leading-6"
            value={message}
            onChange={(event) => setMessage(event.target.value)}
            minLength={10}
            required
          />
          <p className="mt-1 text-[12px] text-[#6a7687]">
            Ditampilkan saat calon klien menekan /start di chat privat maupun di topik grup. Maks 3000 karakter.
          </p>
        </div>
        <div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="label" htmlFor="bot-promo-instagram">URL Instagram</label>
              <input
                id="bot-promo-instagram"
                className="input"
                value={instagramUrl}
                onChange={(event) => setInstagramUrl(event.target.value)}
                placeholder={`https://www.instagram.com/${site.instagram}/`}
              />
            </div>
            <div>
              <label className="label" htmlFor="bot-promo-wa">Nomor WhatsApp Admin</label>
              <input
                id="bot-promo-wa"
                className="input"
                value={whatsapp}
                onChange={(event) => setWhatsapp(event.target.value)}
                placeholder="083186076296"
              />
            </div>
          </div>
          <div>
            <label className="label" htmlFor="bot-promo-url">URL tombol tambahan (opsional)</label>
            <input
              id="bot-promo-url"
              className="input"
              value={ctaUrl}
              onChange={(event) => setCtaUrl(event.target.value)}
              placeholder="https://... (tombol WhatsApp & Instagram memakai kolom di atas)"
            />
          </div>
        </div>
        <label className="flex items-center gap-2 text-[14px] text-brand-navy">
          <input
            type="checkbox"
            checked={enabled}
            onChange={(event) => setEnabled(event.target.checked)}
          />
          Aktifkan pesan promosi otomatis (/start)
        </label>
        <div className="rounded-xl border border-[#e6dcc8] bg-[#fffaf0] p-4 space-y-3">
          <label className="flex items-center gap-2 text-[14px] font-semibold text-brand-navy">
            <input
              type="checkbox"
              checked={autoBroadcastEnabled}
              onChange={(event) => setAutoBroadcastEnabled(event.target.checked)}
            />
            Aktifkan siaran promo otomatis harian
          </label>
          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className="label" htmlFor="bot-auto-time">Jam kirim (WIB, HH:MM)</label>
              <input
                id="bot-auto-time"
                className="input"
                type="time"
                value={autoBroadcastTime}
                onChange={(event) => setAutoBroadcastTime(event.target.value || "16:00")}
              />
            </div>
            <div>
              <label className="label" htmlFor="bot-auto-template">Template (opsional)</label>
              <select
                id="bot-auto-template"
                className="input"
                value={autoBroadcastTemplateId}
                onChange={(event) => setAutoBroadcastTemplateId(event.target.value)}
              >
                <option value="">(Gunakan pesan promosi /start)</option>
                {settings.broadcasts.map((b) => (
                  <option key={b.id} value={b.id}>{b.title}</option>
                ))}
              </select>
            </div>
          </div>
          <p className="text-[12px] text-[#6a7687]">
            Bot mengirim otomatis 1x/hari pada jam yang dipilih (WIB, toleransi ±15 menit). Jam bisa diubah kapan saja di sini atau di tabel <code>BotPromo.autoBroadcastTime</code>; trigger Apps Script menyesuaikan otomatis (instan bila <code>WEBAPP_URL</code> diset, disarankan dengan <code>WEBHOOK_SECRET</code>; jika tidak, pada tick berikutnya tanpa pengiriman dobel). Terakhir kirim: {settings.promo.autoBroadcastLastDate || "-"}.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button type="submit" disabled={saving} className="btn-primary disabled:opacity-60">
            {saving ? "Menyimpan..." : "Simpan Promosi"}
          </button>
          <button
            type="button"
            disabled={sending !== null}
            onClick={() => void sendAction("test")}
            className="btn-outline disabled:opacity-60"
          >
            {sending === "test" ? "Mengirim..." : "Kirim Contoh ke Admin"}
          </button>
          <button
            type="button"
            disabled={sending !== null || settings.subscriberCount === 0}
            onClick={() => void sendAction("broadcast")}
            className="btn-outline disabled:opacity-50"
          >
            {sending === "broadcast" ? "Mengirim..." : `Siarkan ke ${settings.subscriberCount} Target`}
          </button>
        </div>
      </form>

      <form onSubmit={(event) => void saveBroadcast(event)} className="card space-y-4 p-6">
        <div>
          <h2 className="font-display text-xl font-bold text-brand-navy">
            {editingBroadcastId ? "Edit Template Broadcast" : "Buat Template Broadcast"}
          </h2>
          <p className="mt-1 text-[13px] text-[#6a7687]">
            Simpan banyak pesan siaran, pilih target (semua, privat, seluruh topik grup, atau satu topik tertentu), lalu kirim kapan saja dari sini atau dari tombol <strong>📣 Siaran</strong> di Telegram.
          </p>
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="label" htmlFor="bc-title">Judul *</label>
            <input
              id="bc-title"
              className="input"
              value={broadcastForm.title}
              onChange={(event) => setBroadcastForm({ ...broadcastForm, title: event.target.value })}
              placeholder="Promo akhir pekan"
              minLength={2}
              maxLength={80}
              required
            />
          </div>
          <div>
            <label className="label" htmlFor="bc-scope">Target *</label>
            <select
              id="bc-scope"
              className="input"
              value={broadcastForm.scope}
              onChange={(event) => setBroadcastForm({ ...broadcastForm, scope: event.target.value as AdminBotBroadcast["scope"] })}
            >
              <option value="all">Semua chat, grup & topik grup</option>
              <option value="private">Hanya chat privat (DM)</option>
              <option value="groups">Hanya grup biasa (tanpa topik)</option>
              <option value="topics">Hanya topik grup</option>
              <option value="chat">Satu chat/group (tanpa topik)</option>
              <option value="topic">Satu topik tertentu</option>
            </select>
          </div>
        </div>
        {(broadcastForm.scope === "chat" || broadcastForm.scope === "topic") && (
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="label" htmlFor="bc-chat">Chat / Group ID *</label>
              <input
                id="bc-chat"
                className="input"
                value={broadcastForm.targetChatId}
                onChange={(event) => setBroadcastForm({ ...broadcastForm, targetChatId: event.target.value })}
                placeholder="-1001234567890"
                required
              />
            </div>
            {broadcastForm.scope === "topic" && (
              <div>
                <label className="label" htmlFor="bc-thread">Topic ID *</label>
                <input
                  id="bc-thread"
                  className="input"
                  type="number"
                  min={1}
                  value={broadcastForm.targetThreadId}
                  onChange={(event) => setBroadcastForm({ ...broadcastForm, targetThreadId: event.target.value })}
                  placeholder="42"
                  required
                />
              </div>
            )}
          </div>
        )}
        <div>
          <label className="label" htmlFor="bc-message">Isi pesan *</label>
          <textarea
            id="bc-message"
            className="input min-h-[140px] font-sans text-[14px] leading-6"
            value={broadcastForm.message}
            onChange={(event) => setBroadcastForm({ ...broadcastForm, message: event.target.value })}
            placeholder="Tulis pesan broadcast..."
            minLength={10}
            required
          />
        </div>
        <div>
          <label className="label" htmlFor="bc-url">URL tombol CTA (opsional)</label>
          <input
            id="bc-url"
            className="input"
            value={broadcastForm.ctaUrl}
            onChange={(event) => setBroadcastForm({ ...broadcastForm, ctaUrl: event.target.value })}
            placeholder="https://..."
          />
        </div>
        <div className="flex flex-wrap gap-2">
          <button type="submit" disabled={savingBroadcast} className="btn-primary disabled:opacity-60">
            {savingBroadcast ? "Menyimpan..." : editingBroadcastId ? "Simpan Perubahan" : "Simpan Template"}
          </button>
          {!editingBroadcastId && (
            <button
              type="button"
              disabled={savingBroadcast}
              onClick={(event) => void saveBroadcast(event, true)}
              className="btn-outline disabled:opacity-60"
            >
              Simpan & Kirim
            </button>
          )}
          {editingBroadcastId && (
            <button
              type="button"
              className="btn-outline"
              onClick={() => { setEditingBroadcastId(null); setBroadcastForm(EMPTY_BROADCAST); }}
            >
              Batal Edit
            </button>
          )}
        </div>
      </form>

      <div className="card space-y-3 p-6">
        <h2 className="font-display text-xl font-bold text-brand-navy">Daftar Template Broadcast</h2>
        {settings.broadcasts.length === 0 && (
          <p className="text-[13px] text-[#6a7687]">Belum ada template tersimpan.</p>
        )}
        {settings.broadcasts.map((item) => (
          <div
            key={item.id}
            className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#e6dcc8] bg-[#fffaf0] px-4 py-3"
          >
            <div className="min-w-0 flex-1">
              <p className="text-[14px] font-bold text-brand-navy">{item.title}</p>
              <p className="text-[12px] text-[#6a7687]">
                {scopeLabel[item.scope] || item.scope}
                {item.targetChatId ? ` · ${item.targetChatId}` : ""}
                {item.targetThreadId ? ` · topik ${item.targetThreadId}` : ""}
                {` · terkirim ${item.sentCount}x`}
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                disabled={sendingBroadcastId === item.id}
                onClick={() => void sendBroadcast(item.id, item.title)}
                className="rounded-full bg-brand-navy px-3 py-1 text-[12px] font-semibold text-white hover:opacity-90 disabled:opacity-50"
              >
                {sendingBroadcastId === item.id ? "Mengirim..." : "Kirim"}
              </button>
              <button
                type="button"
                onClick={() => {
                  setEditingBroadcastId(item.id);
                  setBroadcastForm({
                    title: item.title,
                    message: item.message,
                    ctaUrl: item.ctaUrl || "",
                    scope: item.scope,
                    targetChatId: item.targetChatId || "",
                    targetThreadId: item.targetThreadId ? String(item.targetThreadId) : "",
                    enabled: item.enabled,
                  });
                  window.scrollTo({ top: 0, behavior: "smooth" });
                }}
                className="rounded-full border border-[#d9cebb] px-3 py-1 text-[12px] font-semibold text-brand-navy hover:bg-[#f7ebd2]"
              >
                Edit
              </button>
              <button
                type="button"
                onClick={() => void deleteBroadcast(item.id, item.title)}
                className="rounded-full border border-[#f0caca] px-3 py-1 text-[12px] font-semibold text-[#b33a2b] hover:bg-[#fff5f5]"
              >
                Hapus
              </button>
            </div>
          </div>
        ))}
      </div>

      <form onSubmit={addAdmin} className="card space-y-4 p-6">
        <div>
          <h2 className="font-display text-xl font-bold text-brand-navy">Admin Telegram (Database)</h2>
          <p className="mt-1 text-[13px] text-[#6a7687]">
            Bisa ditambah lewat <strong>@username</strong> (contoh <code>@jimmyyran</code>) atau Chat ID. Semua admin tersimpan di tabel <code>BotAdmin</code>; <code>ADMIN_CHAT_IDS</code> di .env hanya cadangan. Jika username belum bisa di-resolve, Chat ID otomatis terisi saat akun itu mengirim pesan ke bot.
          </p>
        </div>
        <div className="grid gap-4 sm:grid-cols-3">
          <div>
            <label className="label" htmlFor="bot-admin-id">@username atau Chat ID *</label>
            <input
              id="bot-admin-id"
              className="input"
              value={adminInput}
              onChange={(event) => setAdminInput(event.target.value)}
              placeholder="@jimmyyran atau 7870070178"
              required
            />
          </div>
          <div>
            <label className="label" htmlFor="bot-admin-label">Label (opsional)</label>
            <input
              id="bot-admin-label"
              className="input"
              value={adminLabel}
              onChange={(event) => setAdminLabel(event.target.value)}
              placeholder="Admin utama"
            />
          </div>
          <div className="flex items-end">
            <button type="submit" disabled={addingAdmin} className="btn-primary w-full justify-center disabled:opacity-60">
              {addingAdmin
                ? "Menyimpan..."
                : editingAdminId
                  ? "Simpan Perubahan"
                  : "Tambah Admin"}
            </button>
            {editingAdminId && (
              <button
                type="button"
                className="btn-outline mt-2 w-full justify-center"
                onClick={() => {
                  setEditingAdminId(null);
                  setAdminInput("");
                  setAdminLabel("");
                }}
              >
                Batal Edit
              </button>
            )}
          </div>
        </div>
        <div className="space-y-2">
          {settings.admins.length === 0 && (
            <p className="text-[13px] text-[#6a7687]">Belum ada admin tersimpan di database.</p>
          )}
          {settings.admins.map((admin) => {
            const label = admin.username ? `@${admin.username}` : admin.chatId || admin.id;
            return (
              <div
                key={admin.id}
                className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#e6dcc8] bg-[#fffaf0] px-4 py-3"
              >
                <div>
                  <p className="text-[14px] font-bold text-brand-navy">{label}</p>
                  <p className="text-[12px] text-[#6a7687]">
                    {admin.chatId ? `Chat ID: ${admin.chatId}` : "Menunggu chat ID terhubung"}
                    {admin.label ? ` · ${admin.label}` : ""}
                  </p>
                </div>
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setEditingAdminId(admin.id);
                      setAdminInput(admin.username ? `@${admin.username}` : admin.chatId || "");
                      setAdminLabel(admin.label || "");
                    }}
                    className="rounded-full border border-[#d9cebb] px-3 py-1 text-[12px] font-semibold text-brand-navy hover:bg-[#f7ebd2]"
                  >
                    Edit
                  </button>
                  <button
                    type="button"
                    onClick={() => void removeAdmin(admin.id, label)}
                    className="rounded-full border border-[#f0caca] px-3 py-1 text-[12px] font-semibold text-[#b33a2b] hover:bg-[#fff5f5]"
                  >
                    Hapus
                  </button>
                </div>
              </div>
            );
          })}
        </div>
        <p className="text-[12px] text-[#6a7687]">
          Chat admin efektif: {settings.effectiveAdmins.join(", ") || "(belum ada)"}
        </p>
      </form>

      <div className="card space-y-3 p-6">
        <h2 className="font-display text-xl font-bold text-brand-navy">Target & Topik Grup Terakhir</h2>
        <p className="text-[13px] text-[#6a7687]">
          Setiap topik grup tercatat sebagai target terpisah, sehingga siaran bisa dikirim per topik dengan <code>message_thread_id</code> yang tepat.
        </p>
        <div className="space-y-2">
          {settings.subscribers.length === 0 && (
            <p className="text-[13px] text-[#6a7687]">Belum ada chat/topik yang pernah berinteraksi.</p>
          )}
          {settings.subscribers.map((sub) => (
            <div
              key={sub.id}
              className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#e6dcc8] px-4 py-2 text-[13px]"
            >
              <div>
                <p className="font-semibold text-brand-navy">
                  {sub.isTopic ? "🧵 " : sub.type === "private" ? "💬 " : "👥 "}
                  {sub.chatTitle || sub.username || sub.firstName || sub.chatId}
                  {sub.isTopic && sub.messageThreadId ? ` · #${sub.messageThreadId}` : ""}
                </p>
                <p className="text-[12px] text-[#6a7687]">
                  {sub.chatId}
                  {sub.username ? ` · @${sub.username}` : ""}
                  {sub.type !== "private" ? ` · ${sub.type}` : ""}
                </p>
              </div>
              <button
                type="button"
                className="rounded-full border border-[#d9cebb] px-3 py-1 text-[12px] font-semibold text-brand-navy hover:bg-[#f7ebd2]"
                onClick={() => {
                  setEditingBroadcastId(null);
                  setBroadcastForm({
                    ...EMPTY_BROADCAST,
                    scope: sub.isTopic ? "topic" : "chat",
                    targetChatId: sub.chatId,
                    targetThreadId: sub.isTopic && sub.messageThreadId ? String(sub.messageThreadId) : "",
                  });
                  window.scrollTo({ top: 0, behavior: "smooth" });
                }}
              >
                Buat Siaran
              </button>
            </div>
          ))}
        </div>
      </div>

      <div className="card p-6">
        <h3 className="font-display text-lg font-bold text-brand-navy">Tombol & Perintah Telegram</h3>
        <ul className="mt-3 space-y-2 text-[14px] leading-6 text-[#425168]">
          <li><code>/start</code> — promosi + tombol Konsultasi/Instagram/Chat ID (berlaku di privat & topik grup).</li>
          <li><code>📊 Menu</code> / <code>/menu</code> — panel tombol: Promosi, Broadcast, Admin, Topik, Lead, Review, Testimoni.</li>
          <li><code>📣 Siaran</code> / <code>/broadcast</code> — CRUD template broadcast + kirim per target/topik.</li>
          <li><code>👥 Admin</code> / <code>/adminadd @username</code> — kelola admin dari database berbasis username atau chat ID.</li>
          <li><code>🆔 Chat ID</code> / <code>/chatid</code> — menampilkan Chat ID, Topic ID, dan @username.</li>
          <li><code>/promosi</code> — ubah teks, URL CTA, aktif/nonaktif, pratinjau, dan siarkan promo /start.</li>
        </ul>
        <p className="mt-3 text-[12px] text-[#6a7687]">
          Balasan bot selalu mengikuti <code>message_thread_id</code> topik grup tempat perintah dikirim.
        </p>
      </div>
    </div>
  );
}
