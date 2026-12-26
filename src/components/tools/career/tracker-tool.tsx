"use client";

import { FormEvent, useEffect, useMemo, useRef, useState } from "react";
import { BriefcaseBusiness, CalendarClock, Check, ChevronDown, ClipboardCheck, Pencil, Plus, Search, Trash2, X } from "lucide-react";
import { useToast } from "@/components/ui/toast";
import { downloadCsv, downloadDocx, downloadPdf, type DocBlock } from "./export";
import {
  DownloadButtons,
  Field,
  LocalSaveNote,
  PanelHeader,
  SelectField,
  ToolEmptyState,
  formatDateId,
  readStorage,
  todayIso,
  writeStorage,
} from "./shared";

type ApplicationStatus = "Disiapkan" | "Dilamar" | "Wawancara" | "Ditolak" | "Diterima";

type Application = {
  id: string;
  company: string;
  role: string;
  date: string;
  status: ApplicationStatus;
  note: string;
  location: string;
  source: string;
  link: string;
  contact: string;
  salary: string;
  nextStep: string;
  nextDate: string;
};

type Draft = Omit<Application, "id">;

const STORAGE_KEY = "lsh-application-tracker";
const STATUSES: ApplicationStatus[] = ["Disiapkan", "Dilamar", "Wawancara", "Ditolak", "Diterima"];
const FINAL_STATUSES: ApplicationStatus[] = ["Ditolak", "Diterima"];

const statusStyles: Record<ApplicationStatus, string> = {
  Disiapkan: "bg-slate-100 text-slate-700",
  Dilamar: "bg-brand-soft text-brand-primary",
  Wawancara: "bg-[#FEF3C7] text-[#8A5A00]",
  Ditolak: "bg-[#FDECEE] text-danger",
  Diterima: "bg-[#E7F7F0] text-success",
};

const sourceOptions = [
  "LokerSumbarHub",
  "LinkedIn",
  "Jobstreet",
  "Glints",
  "Instagram",
  "Referral / info alumni",
  "Website perusahaan",
  "Lainnya",
].map((value) => ({ value, label: value }));

const EMPTY_DRAFT: Draft = {
  company: "",
  role: "",
  date: "",
  status: "Disiapkan",
  note: "",
  location: "",
  source: "",
  link: "",
  contact: "",
  salary: "",
  nextStep: "",
  nextDate: "",
};

function createId() {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") return crypto.randomUUID();
  return `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

function text(value: unknown) {
  return typeof value === "string" ? value : "";
}

function normalizeItems(value: unknown): Application[] {
  if (!Array.isArray(value)) return [];
  const result: Application[] = [];
  for (const raw of value) {
    if (!raw || typeof raw !== "object") continue;
    const item = raw as Record<string, unknown>;
    const company = text(item.company).trim();
    const role = text(item.role).trim();
    if (!company && !role) continue;
    const status = STATUSES.includes(item.status as ApplicationStatus) ? (item.status as ApplicationStatus) : "Disiapkan";
    result.push({
      id: text(item.id) || createId(),
      company,
      role,
      date: text(item.date),
      status,
      note: text(item.note),
      location: text(item.location),
      source: text(item.source),
      link: text(item.link),
      contact: text(item.contact),
      salary: text(item.salary),
      nextStep: text(item.nextStep),
      nextDate: text(item.nextDate),
    });
  }
  return result;
}

function dateValue(iso: string) {
  if (!iso) return 0;
  const time = new Date(`${iso}T00:00:00`).getTime();
  return Number.isNaN(time) ? 0 : time;
}

function shortDate(iso: string) {
  return formatDateId(iso, { day: "numeric", month: "short", year: "numeric" });
}

export function ApplicationTracker() {
  const [items, setItems] = useState<Application[]>([]);
  const [ready, setReady] = useState(false);
  const [draft, setDraft] = useState<Draft>(EMPTY_DRAFT);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [extraOpen, setExtraOpen] = useState(false);
  const [statusFilter, setStatusFilter] = useState<"Semua" | ApplicationStatus>("Semua");
  const [query, setQuery] = useState("");
  const [today, setToday] = useState("");
  const formRef = useRef<HTMLDivElement | null>(null);
  const { toast } = useToast();

  useEffect(() => {
    const saved = readStorage<unknown>(STORAGE_KEY, []);
    setItems(normalizeItems(saved));
    setDraft((previous) => ({ ...previous, date: todayIso() }));
    setToday(todayIso());
    setReady(true);
  }, []);

  useEffect(() => {
    if (!ready) return;
    writeStorage(STORAGE_KEY, items);
  }, [items, ready]);

  function update<K extends keyof Draft>(key: K, value: Draft[K]) {
    setDraft((previous) => ({ ...previous, [key]: value }));
  }

  const counts = useMemo(() => {
    const result: Record<string, number> = { Semua: items.length };
    for (const status of STATUSES) result[status] = 0;
    for (const item of items) result[item.status] += 1;
    return result;
  }, [items]);

  const sortedItems = useMemo(() => [...items].sort((a, b) => dateValue(b.date) - dateValue(a.date)), [items]);

  const filteredItems = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return sortedItems.filter((item) => {
      if (statusFilter !== "Semua" && item.status !== statusFilter) return false;
      if (!needle) return true;
      return [item.company, item.role, item.location, item.source, item.note, item.nextStep, item.contact]
        .join(" ")
        .toLowerCase()
        .includes(needle);
    });
  }, [sortedItems, statusFilter, query]);

  function scrollToForm() {
    formRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  function submit(event: FormEvent) {
    event.preventDefault();
    if (!draft.company.trim() || !draft.role.trim()) {
      toast("Isi nama perusahaan dan posisi terlebih dahulu.", "error");
      return;
    }
    if (draft.link.trim() && !/^https?:\/\//i.test(draft.link.trim())) {
      toast("Tautan lowongan harus diawali http:// atau https://", "error");
      return;
    }
    const payload: Draft = {
      company: draft.company.trim(),
      role: draft.role.trim(),
      date: draft.date || todayIso(),
      status: draft.status,
      note: draft.note.trim(),
      location: draft.location.trim(),
      source: draft.source,
      link: draft.link.trim(),
      contact: draft.contact.trim(),
      salary: draft.salary.trim(),
      nextStep: draft.nextStep.trim(),
      nextDate: draft.nextDate,
    };
    if (editingId) {
      setItems((current) => current.map((item) => (item.id === editingId ? { ...item, ...payload } : item)));
      setEditingId(null);
      toast("Lamaran diperbarui.", "success");
    } else {
      setItems((current) => [{ id: createId(), ...payload }, ...current]);
      toast("Lamaran ditambahkan dan disimpan di perangkat ini.", "success");
    }
    setDraft({ ...EMPTY_DRAFT, date: todayIso() });
    setExtraOpen(false);
  }

  function startEdit(item: Application) {
    setEditingId(item.id);
    setDraft({
      company: item.company,
      role: item.role,
      date: item.date || todayIso(),
      status: item.status,
      note: item.note,
      location: item.location,
      source: item.source,
      link: item.link,
      contact: item.contact,
      salary: item.salary,
      nextStep: item.nextStep,
      nextDate: item.nextDate,
    });
    const hasExtra = Boolean(item.location || item.source || item.link || item.contact || item.salary || item.nextStep || item.nextDate || item.note);
    setExtraOpen(hasExtra);
    scrollToForm();
  }

  function cancelEdit() {
    setEditingId(null);
    setDraft({ ...EMPTY_DRAFT, date: todayIso() });
    setExtraOpen(false);
  }

  function removeItem(item: Application) {
    if (!window.confirm(`Hapus lamaran ${item.role} di ${item.company}?`)) return;
    setItems((current) => current.filter((entry) => entry.id !== item.id));
    if (editingId === item.id) cancelEdit();
    toast("Lamaran dihapus.", "info");
  }

  function updateStatus(id: string, status: ApplicationStatus) {
    setItems((current) => current.map((item) => (item.id === id ? { ...item, status } : item)));
  }

  function isOverdue(item: Application) {
    return Boolean(today && item.nextDate && item.nextDate < today && !FINAL_STATUSES.includes(item.status));
  }

  function buildBlocks(): DocBlock[] {
    const blocks: DocBlock[] = [
      { type: "title", text: "Daftar Lamaran Kerja" },
      {
        type: "subtitle",
        text: `Diperbarui ${shortDate(todayIso())} | Total ${items.length} lamaran`,
      },
      {
        type: "bullets",
        items: STATUSES.map((status) => `${status}: ${counts[status] ?? 0} lamaran`),
      },
    ];
    for (const item of sortedItems) {
      blocks.push({ type: "heading", text: `${item.role} - ${item.company}` });
      blocks.push({ type: "keyValue", label: "Status", value: item.status });
      if (item.date) blocks.push({ type: "keyValue", label: "Tanggal lamaran", value: shortDate(item.date) });
      if (item.location) blocks.push({ type: "keyValue", label: "Lokasi", value: item.location });
      if (item.source) blocks.push({ type: "keyValue", label: "Sumber lowongan", value: item.source });
      if (item.salary) blocks.push({ type: "keyValue", label: "Kisaran gaji", value: item.salary });
      if (item.contact) blocks.push({ type: "keyValue", label: "Kontak", value: item.contact });
      if (item.link) blocks.push({ type: "keyValue", label: "Tautan lowongan", value: item.link });
      if (item.nextStep) blocks.push({ type: "keyValue", label: "Langkah berikutnya", value: item.nextStep });
      if (item.nextDate) blocks.push({ type: "keyValue", label: "Tanggal tindak lanjut", value: shortDate(item.nextDate) });
      if (item.note) blocks.push({ type: "keyValue", label: "Catatan", value: item.note });
    }
    if (items.length === 0) {
      blocks.push({ type: "paragraph", text: "Belum ada lamaran yang dicatat." });
    }
    blocks.push(
      { type: "divider" },
      {
        type: "paragraph",
        text: "Data ini tersimpan di browser perangkat Anda. Ekspor daftar secara berkala untuk menjaga cadangan.",
      },
    );
    return blocks;
  }

  function exportCsv() {
    if (items.length === 0) {
      toast("Belum ada lamaran untuk diekspor.", "error");
      return;
    }
    const rows: Array<Array<string>> = [
      [
        "Perusahaan",
        "Posisi",
        "Tanggal Lamaran",
        "Status",
        "Lokasi",
        "Sumber",
        "Kisaran Gaji",
        "Kontak",
        "Tautan",
        "Langkah Berikutnya",
        "Tanggal Tindak Lanjut",
        "Catatan",
      ],
      ...sortedItems.map((item) => [
        item.company,
        item.role,
        item.date,
        item.status,
        item.location,
        item.source,
        item.salary,
        item.contact,
        item.link,
        item.nextStep,
        item.nextDate,
        item.note,
      ]),
    ];
    try {
      downloadCsv(`Tracker-Lamaran-${todayIso()}.csv`, rows);
      toast("Daftar lamaran CSV berhasil diunduh.", "success");
    } catch {
      toast("Gagal membuat file CSV. Silakan coba lagi.", "error");
    }
  }

  async function exportDocument(format: "pdf" | "docx") {
    if (items.length === 0) {
      toast("Belum ada lamaran untuk diekspor.", "error");
      return;
    }
    const filename = `Tracker-Lamaran-${todayIso()}`;
    try {
      const blocks = buildBlocks();
      if (format === "pdf") {
        await downloadPdf(`${filename}.pdf`, blocks, { title: "Daftar Lamaran Kerja" });
        toast("Daftar lamaran PDF berhasil diunduh.", "success");
      } else {
        await downloadDocx(`${filename}.docx`, blocks, { title: "Daftar Lamaran Kerja" });
        toast("Daftar lamaran Word berhasil diunduh.", "success");
      }
    } catch {
      toast(`Gagal membuat file ${format === "pdf" ? "PDF" : "Word"}. Silakan coba lagi.`, "error");
    }
  }

  const filterButtons: Array<"Semua" | ApplicationStatus> = ["Semua", ...STATUSES];

  return (
    <div className="grid gap-6 lg:grid-cols-[.8fr_1.2fr]">
      <div className="space-y-4 sm:space-y-6">
        <div ref={formRef} className="card-base scroll-mt-24 p-5 sm:p-6">
          <PanelHeader
            icon={ClipboardCheck}
            title="Tracker lamaran"
            description="Catat lamaran agar tindak lanjut dan jadwal wawancara tidak terlewat. Data hanya disimpan di browser ini dan bisa diekspor ke CSV, PDF, atau Word."
          />
          <form onSubmit={submit} className="space-y-4">
            <Field label="Nama perusahaan" value={draft.company} onChange={(value) => update("company", value)} placeholder="Contoh: PT Andalas Maju" />
            <Field label="Posisi" value={draft.role} onChange={(value) => update("role", value)} placeholder="Contoh: Staff Administrasi" />
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Tanggal lamaran" value={draft.date} onChange={(value) => update("date", value)} type="date" />
              <SelectField
                label="Status"
                value={draft.status}
                onChange={(value) => update("status", value as ApplicationStatus)}
                options={STATUSES.map((status) => ({ value: status, label: status }))}
              />
            </div>

            <div>
              <button
                type="button"
                onClick={() => setExtraOpen((previous) => !previous)}
                aria-expanded={extraOpen}
                className="flex w-full items-center justify-between gap-2 rounded-xl border border-line bg-surface-soft px-4 py-3 text-left text-sm font-semibold text-brand-navy"
              >
                Detail tambahan (opsional)
                <ChevronDown className={`h-4 w-4 shrink-0 transition-transform ${extraOpen ? "rotate-180" : ""}`} />
              </button>
              {extraOpen && (
                <div className="mt-4 space-y-4 rounded-xl border border-line p-4">
                  <div className="grid gap-4 sm:grid-cols-2">
                    <Field label="Lokasi kerja" value={draft.location} onChange={(value) => update("location", value)} placeholder="Contoh: Padang" />
                    <SelectField
                      label="Sumber lowongan"
                      value={draft.source}
                      onChange={(value) => update("source", value)}
                      options={[{ value: "", label: "Tidak dicatat" }, ...sourceOptions]}
                    />
                    <Field label="Kisaran gaji" value={draft.salary} onChange={(value) => update("salary", value)} placeholder="Contoh: Rp3-4 juta" />
                    <Field label="Kontak HR" value={draft.contact} onChange={(value) => update("contact", value)} placeholder="Contoh: 0812-xxxx / email" />
                    <Field
                      label="Tautan lowongan"
                      value={draft.link}
                      onChange={(value) => update("link", value)}
                      placeholder="https://..."
                      type="url"
                      hint="Harus diawali http:// atau https://."
                      className="sm:col-span-2"
                    />
                    <Field
                      label="Langkah berikutnya"
                      value={draft.nextStep}
                      onChange={(value) => update("nextStep", value)}
                      placeholder="Contoh: Konfirmasi jadwal wawancara via WhatsApp"
                      optional
                      className="sm:col-span-2"
                    />
                    <Field
                      label="Tanggal tindak lanjut"
                      value={draft.nextDate}
                      onChange={(value) => update("nextDate", value)}
                      type="date"
                      optional
                      hint="Akan ditandai jika tanggalnya sudah lewat."
                      className="sm:col-span-2"
                    />
                  </div>
                  <Field
                    label="Catatan"
                    value={draft.note}
                    onChange={(value) => update("note", value)}
                    placeholder="Contoh: dikirim lewat email, lampiran CV dan ijazah"
                    multiline
                    optional
                  />
                </div>
              )}
            </div>

            <div className="flex flex-col gap-2.5 sm:flex-row">
              <button type="submit" className="btn-primary flex-1">
                {editingId ? <Check className="h-4 w-4" /> : <Plus className="h-4 w-4" />}
                {editingId ? "Simpan perubahan" : "Tambah lamaran"}
              </button>
              {editingId && (
                <button type="button" onClick={cancelEdit} className="btn-outline sm:w-auto">
                  <X className="h-4 w-4" /> Batal
                </button>
              )}
            </div>
            {editingId && <p className="text-xs text-ink-muted">Sedang mengubah lamaran yang dipilih. Tekan Batal untuk menambah lamaran baru.</p>}
          </form>
        </div>
        <LocalSaveNote text="Data lamaran tersimpan di localStorage browser ini. Tidak dikirim ke server." />
      </div>

      <div className="card-base p-5 sm:p-6">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h3 className="font-heading text-lg font-bold text-brand-navy">Lamaran tersimpan</h3>
            <p className="mt-1 text-xs text-ink-secondary">
              {items.length} lamaran dicatat
              {filteredItems.length !== items.length ? ` · ${filteredItems.length} ditampilkan` : ""}
            </p>
          </div>
          <DownloadButtons
            onPdf={() => exportDocument("pdf")}
            onWord={() => exportDocument("docx")}
            onCsv={exportCsv}
            disabled={items.length === 0}
          />
        </div>

        <div className="mt-4 flex flex-wrap gap-2" role="group" aria-label="Filter status lamaran">
          {filterButtons.map((status) => {
            const selected = statusFilter === status;
            return (
              <button
                key={status}
                type="button"
                onClick={() => setStatusFilter(status)}
                aria-pressed={selected}
                className={`rounded-lg border px-2.5 py-1.5 text-xs font-semibold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-primary ${
                  selected ? "border-brand-primary bg-brand-soft text-brand-primary" : "border-line bg-white text-ink-secondary hover:border-brand-primary/50"
                }`}
              >
                {status} ({counts[status] ?? 0})
              </button>
            );
          })}
        </div>

        {items.length > 0 && (
          <div className="relative mt-3">
            <Search className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-ink-muted" />
            <input
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              className="input-base pl-10"
              placeholder="Cari perusahaan, posisi, lokasi, atau catatan..."
              aria-label="Cari lamaran"
            />
          </div>
        )}

        {items.length === 0 ? (
          <ToolEmptyState icon={ClipboardCheck} text="Belum ada lamaran yang dicatat. Tambahkan dari formulir di samping, lalu pantau statusnya di sini." />
        ) : filteredItems.length === 0 ? (
          <ToolEmptyState icon={Search} text="Tidak ada lamaran yang cocok dengan filter atau kata pencarian. Coba hapus filter atau ubah kata kunci." />
        ) : (
          <div className="mt-5 space-y-3">
            {filteredItems.map((item) => {
              const overdue = isOverdue(item);
              const safeLink = /^https?:\/\//i.test(item.link) ? item.link : "";
              const metaLine = [item.salary, item.contact].filter(Boolean).join(" · ");
              return (
                <article key={item.id} className="rounded-xl border border-line p-4">
                  <div className="flex items-start gap-3">
                    <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-brand-soft text-brand-primary">
                      <BriefcaseBusiness className="h-4 w-4" />
                    </span>
                    <div className="min-w-0 flex-1">
                      <h4 className="break-words text-sm font-bold text-brand-navy">{item.role}</h4>
                      <p className="mt-0.5 break-words text-sm text-ink-secondary">
                        {item.company}
                        {item.location ? ` · ${item.location}` : ""}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => startEdit(item)}
                      className="rounded-lg p-2 text-ink-muted hover:bg-brand-soft hover:text-brand-primary"
                      aria-label={`Ubah lamaran ${item.role} di ${item.company}`}
                    >
                      <Pencil className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => removeItem(item)}
                      className="rounded-lg p-2 text-ink-muted hover:bg-[#FDECEE] hover:text-danger"
                      aria-label={`Hapus lamaran ${item.role} di ${item.company}`}
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>

                  <div className="mt-3 flex flex-wrap items-center gap-2">
                    <select
                      value={item.status}
                      onChange={(event) => updateStatus(item.id, event.target.value as ApplicationStatus)}
                      className={`rounded-lg border-0 px-2.5 py-1.5 text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-brand-primary/30 ${statusStyles[item.status]}`}
                      aria-label={`Status lamaran ${item.role}`}
                    >
                      {STATUSES.map((status) => (
                        <option key={status} value={status}>
                          {status}
                        </option>
                      ))}
                    </select>
                    {item.date && <span className="text-xs text-ink-muted">Dilamar {shortDate(item.date)}</span>}
                    {item.source && (
                      <span className="rounded-lg bg-surface-soft px-2 py-1 text-[11px] font-medium text-ink-secondary">{item.source}</span>
                    )}
                    {item.nextDate && (
                      <span
                        className={`inline-flex items-center gap-1 rounded-lg px-2 py-1 text-[11px] font-semibold ${
                          overdue ? "bg-[#FEF3C7] text-[#8A5A00]" : "bg-surface-soft text-ink-secondary"
                        }`}
                      >
                        <CalendarClock className="h-3 w-3" />
                        {overdue ? `Tindak lanjut lewat ${shortDate(item.nextDate)}` : `Tindak lanjut ${shortDate(item.nextDate)}`}
                      </span>
                    )}
                  </div>

                  {metaLine && <p className="mt-2.5 break-words text-xs text-ink-secondary">{metaLine}</p>}
                  {item.nextStep && (
                    <p className="mt-2 break-words text-xs leading-relaxed text-ink-secondary">
                      <span className="font-semibold text-ink">Langkah berikutnya:</span> {item.nextStep}
                    </p>
                  )}
                  {item.note && <p className="mt-2 whitespace-pre-line break-words rounded-lg bg-surface-soft px-3 py-2 text-xs leading-relaxed text-ink-secondary">{item.note}</p>}
                  {safeLink && (
                    <a
                      href={safeLink}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mt-2 inline-block break-all text-xs font-semibold text-brand-primary hover:underline"
                    >
                      {safeLink}
                    </a>
                  )}
                </article>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
