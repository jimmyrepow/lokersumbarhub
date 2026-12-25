"use client";

import { useEffect, useRef, useState } from "react";
import { Download, Eraser, FileText, ImagePlus, Plus, Printer, Sparkles, Trash2, Upload } from "lucide-react";
import { useToast } from "@/components/ui/toast";
import type { JobSeekerProfile } from "@/lib/types";
import {
  buildCvBodyHtml,
  buildPrintDocument,
  CV_DOC_CSS,
  CV_DRAFT_KEY,
  CV_MAX_PHOTO_BYTES,
  CV_TEMPLATES,
  EMPTY_CV_DATA,
  initialCvData,
  parseCvDraft,
  SAMPLE_CV_DATA,
  type CvData,
  type CvEducation,
  type CvExperience,
  type CvProject,
  type CvTemplateId,
} from "@/lib/cv-templates";

function updateItem<T>(list: T[], index: number, patch: Partial<T>): T[] {
  return list.map((item, i) => (i === index ? { ...item, ...patch } : item));
}

async function fileToDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(new Error("Gagal membaca berkas."));
    reader.readAsDataURL(file);
  });
}

/** Shrink the photo so the browser draft stays small and under the storage quota. */
async function shrinkPhoto(file: File): Promise<string> {
  const dataUrl = await fileToDataUrl(file);
  try {
    const img = new Image();
    img.src = dataUrl;
    await new Promise<void>((resolve, reject) => {
      img.onload = () => resolve();
      img.onerror = () => reject(new Error("Gagal memuat gambar."));
    });
    const max = 600;
    const scale = Math.min(1, max / Math.max(img.width, img.height));
    const canvas = document.createElement("canvas");
    canvas.width = Math.max(1, Math.round(img.width * scale));
    canvas.height = Math.max(1, Math.round(img.height * scale));
    const ctx = canvas.getContext("2d");
    if (!ctx) return dataUrl;
    ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
    return canvas.toDataURL("image/jpeg", 0.82);
  } catch {
    return dataUrl;
  }
}

function emptyData(): CvData {
  return {
    ...EMPTY_CV_DATA,
    experiences: [{ ...EMPTY_CV_DATA.experiences[0] }],
    educations: [{ ...EMPTY_CV_DATA.educations[0] }],
    projects: [{ ...EMPTY_CV_DATA.projects[0] }],
  };
}

export function CvBuilder({ profile, email: initialEmail = "" }: { profile: JobSeekerProfile | null; email?: string }) {
  const { toast } = useToast();
  const [data, setData] = useState<CvData>(() => initialCvData(profile, initialEmail));
  const [ready, setReady] = useState(false);
  const photoInputRef = useRef<HTMLInputElement>(null);
  const draftInputRef = useRef<HTMLInputElement>(null);
  const template = CV_TEMPLATES.find((t) => t.id === data.template) ?? CV_TEMPLATES[0];

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(CV_DRAFT_KEY);
      const draft = raw ? parseCvDraft(raw) : null;
      if (draft) setData(draft);
    } catch {
      // localStorage can be disabled; the builder still works in memory.
    }
    setReady(true);
  }, []);

  useEffect(() => {
    if (!ready) return;
    try {
      window.localStorage.setItem(CV_DRAFT_KEY, JSON.stringify(data));
    } catch {
      // Storage full or disabled: keep working without saving the draft.
    }
  }, [data, ready]);

  function set<K extends keyof CvData>(key: K, value: CvData[K]) {
    setData((d) => ({ ...d, [key]: value }));
  }

  async function handlePhoto(file: File) {
    if (!file.type.startsWith("image/")) {
      toast("Pilih berkas gambar (JPG atau PNG).", "error");
      return;
    }
    if (file.size > CV_MAX_PHOTO_BYTES) {
      toast("Ukuran foto maksimal 2 MB.", "error");
      return;
    }
    try {
      const photo = await shrinkPhoto(file);
      set("photo", photo);
      toast("Foto ditambahkan.");
    } catch (err) {
      toast(err instanceof Error ? err.message : "Gagal memuat foto.", "error");
    } finally {
      if (photoInputRef.current) photoInputRef.current.value = "";
    }
  }

  function printCv() {
    if (!data.fullName.trim()) {
      toast("Isi nama lengkap terlebih dahulu.", "error");
      return;
    }
    const win = window.open("", "_blank", "width=900,height=760");
    if (!win) {
      toast("Izinkan pop-up untuk membuka pratinjau cetak.", "error");
      return;
    }
    win.document.open();
    win.document.write(buildPrintDocument(data));
    win.document.close();
    win.focus();
    toast("Pilih 'Simpan sebagai PDF' pada dialog cetak.");
  }

  function downloadDraft() {
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `CV-draf-${(data.fullName.trim() || "tanpa-nama").replace(/\s+/g, "_")}.json`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    toast("Draf CV diunduh.");
  }

  async function openDraft(file: File) {
    try {
      const text = await file.text();
      const draft = parseCvDraft(text);
      if (!draft) throw new Error("Berkas draf tidak valid.");
      setData(draft);
      toast("Draf CV dimuat.");
    } catch (err) {
      toast(err instanceof Error ? err.message : "Gagal membuka draf.", "error");
    } finally {
      if (draftInputRef.current) draftInputRef.current.value = "";
    }
  }

  function clearAll() {
    if (!window.confirm("Kosongkan semua data CV dan hapus draf di perangkat ini?")) return;
    setData(emptyData());
    try {
      window.localStorage.removeItem(CV_DRAFT_KEY);
    } catch {
      // ignore
    }
    toast("Data CV dikosongkan.");
  }

  function fillSample() {
    setData((d) => ({ ...SAMPLE_CV_DATA, template: d.template, photo: d.photo }));
    toast("Contoh data diisi. Anda bisa mengubahnya.");
  }

  function downloadHtml() {
    if (!data.fullName.trim()) {
      toast("Isi nama lengkap terlebih dahulu.", "error");
      return;
    }
    const blob = new Blob([buildPrintDocument(data)], { type: "text/html;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `CV-${data.fullName.trim().replace(/\s+/g, "_")}.html`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    toast("Berkas CV diunduh.");
  }

  const hasPhotoTemplate = template.supportsPhoto;

  return (
    <div className="space-y-5">
      <style>{CV_DOC_CSS}</style>

      <div className="card-base space-y-4 p-5 sm:p-6">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h3 className="font-heading text-base font-bold text-brand-navy">1. Pilih template Anda</h3>
            <p className="mt-1 text-xs text-ink-secondary">{CV_TEMPLATES.length} pilihan tersedia. Data diproses di browser Anda.</p>
          </div>
          <div className="flex flex-wrap gap-2">
            <button type="button" onClick={printCv} className="btn-primary px-4 py-2 text-xs"><Printer className="h-4 w-4" /> Cetak / Simpan PDF</button>
            <button type="button" onClick={fillSample} className="btn-outline px-3.5 py-2 text-xs"><Sparkles className="h-4 w-4" /> Isi contoh</button>
            <button type="button" onClick={downloadDraft} className="btn-outline px-3.5 py-2 text-xs"><Download className="h-4 w-4" /> Unduh draf</button>
            <button type="button" onClick={() => draftInputRef.current?.click()} className="btn-outline px-3.5 py-2 text-xs"><Upload className="h-4 w-4" /> Buka draf</button>
            <button type="button" onClick={clearAll} className="inline-flex items-center gap-1.5 rounded-xl border border-danger/30 px-3.5 py-2 text-xs font-semibold text-danger hover:bg-[#FDECEE]"><Eraser className="h-4 w-4" /> Kosongkan</button>
            <input
              ref={draftInputRef}
              type="file"
              accept="application/json,.json"
              className="hidden"
              onChange={(e) => e.target.files?.[0] && openDraft(e.target.files[0])}
            />
          </div>
        </div>

        <div className="grid gap-2.5 sm:grid-cols-2 xl:grid-cols-5">
          {CV_TEMPLATES.map((t) => {
            const active = data.template === t.id;
            return (
              <button
                key={t.id}
                type="button"
                aria-pressed={active}
                onClick={() => set("template", t.id)}
                className={`rounded-xl border p-3 text-left transition ${
                  active ? "border-brand-primary bg-brand-soft ring-2 ring-brand-primary/20" : "border-line bg-white hover:border-brand-primary/40"
                }`}
              >
                <TemplateThumb id={t.id} active={active} />
                <p className={`mt-2 text-sm font-bold ${active ? "text-brand-primary" : "text-brand-navy"}`}>{t.name}</p>
                <p className="mt-0.5 text-[11px] leading-snug text-ink-secondary">{t.description}</p>
              </button>
            );
          })}
        </div>
        <p className="text-[11px] text-ink-muted">
          Data CV diproses di browser Anda. Pilih &ldquo;Simpan sebagai PDF&rdquo; pada dialog cetak untuk mengunduh PDF.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)]">
        <div className="space-y-5">
          <section className="card-base space-y-4 p-5 sm:p-6">
            <div>
              <h3 className="font-heading text-base font-bold text-brand-navy">2. Isi informasi Anda</h3>
              <p className="mt-1 text-xs text-ink-secondary">Profil dan kontak</p>
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <TextField label="Nama lengkap" value={data.fullName} onChange={(v) => set("fullName", v)} placeholder="Contoh: Budi Santoso" />
              <TextField label="Posisi / bidang keahlian" value={data.headline} onChange={(v) => set("headline", v)} placeholder="Contoh: Web Developer" />
              <TextField label="Email" type="email" value={data.email} onChange={(v) => set("email", v)} placeholder="nama@email.com" />
              <TextField label="Telepon" value={data.phone} onChange={(v) => set("phone", v)} placeholder="Nomor yang bisa dihubungi" />
              <TextField label="Kota" value={data.city} onChange={(v) => set("city", v)} placeholder="Contoh: Padang" />
              <TextField label="Website / portofolio" value={data.website} onChange={(v) => set("website", v)} placeholder="https://..." />
            </div>
            <div>
              <label className="label-base">Ringkasan profil</label>
              <textarea
                rows={3}
                value={data.summary}
                onChange={(e) => set("summary", e.target.value)}
                placeholder="Ceritakan pengalaman, keahlian, dan kontribusi Anda secara singkat."
                className="input-base resize-y py-2.5"
              />
            </div>

            <div className="rounded-xl border border-line bg-surface-soft p-4">
              <label className="label-base">Foto opsional</label>
              <div className="mt-1 flex flex-wrap items-center gap-3">
                {data.photo ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={data.photo} alt="Foto CV" width={64} height={64} loading="lazy" decoding="async" className="h-16 w-16 rounded-full object-cover ring-2 ring-white" />
                ) : null}
                <input
                  ref={photoInputRef}
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) => e.target.files?.[0] && handlePhoto(e.target.files[0])}
                />
                <button type="button" onClick={() => photoInputRef.current?.click()} className="btn-outline px-3.5 py-2 text-xs">
                  <ImagePlus className="h-4 w-4" /> {data.photo ? "Ganti foto" : "Pilih foto"}
                </button>
                {data.photo && (
                  <button
                    type="button"
                    onClick={() => set("photo", "")}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-danger/30 px-3.5 py-2 text-xs font-semibold text-danger hover:bg-[#FDECEE]"
                  >
                    <Trash2 className="h-4 w-4" /> Hapus foto
                  </button>
                )}
              </div>
              <p className="mt-2 text-[11px] text-ink-muted">
                Maksimal 2 MB. {hasPhotoTemplate ? "Foto muncul di template ini." : "Foto hanya muncul pada template Profesional Biru."}
              </p>
            </div>
          </section>

          <section className="card-base space-y-4 p-5 sm:p-6">
            <div className="flex items-center justify-between gap-3">
              <h3 className="font-heading text-base font-bold text-brand-navy">Pengalaman</h3>
              <button
                type="button"
                onClick={() => set("experiences", [...data.experiences, { position: "", company: "", period: "", description: "" }])}
                className="btn-outline px-3 py-1.5 text-xs"
              >
                <Plus className="h-4 w-4" /> Tambah pengalaman
              </button>
            </div>
            {data.experiences.map((item, i) => (
              <div key={i} className="space-y-3 rounded-xl border border-line bg-surface-soft p-4">
                <div className="flex items-center justify-between">
                  <p className="text-xs font-bold text-brand-navy">Pengalaman {i + 1}</p>
                  {data.experiences.length > 1 && (
                    <button
                      type="button"
                      onClick={() => set("experiences", data.experiences.filter((_, idx) => idx !== i))}
                      className="inline-flex items-center gap-1 text-xs font-semibold text-danger hover:underline"
                    >
                      <Trash2 className="h-3.5 w-3.5" /> Hapus bagian ini
                    </button>
                  )}
                </div>
                <div className="grid gap-3 sm:grid-cols-2">
                  <TextField label="Jabatan" value={item.position} onChange={(v) => set("experiences", updateItem<CvExperience>(data.experiences, i, { position: v }))} />
                  <TextField label="Perusahaan / organisasi" value={item.company} onChange={(v) => set("experiences", updateItem<CvExperience>(data.experiences, i, { company: v }))} />
                </div>
                <TextField label="Periode" value={item.period} onChange={(v) => set("experiences", updateItem<CvExperience>(data.experiences, i, { period: v }))} placeholder="Contoh: Jan 2023 – Sekarang" />
                <div>
                  <label className="label-base">Tanggung jawab / pencapaian</label>
                  <textarea
                    rows={3}
                    value={item.description}
                    onChange={(e) => set("experiences", updateItem<CvExperience>(data.experiences, i, { description: e.target.value }))}
                    className="input-base resize-y py-2.5"
                  />
                </div>
              </div>
            ))}
          </section>

          <section className="card-base space-y-4 p-5 sm:p-6">
            <div className="flex items-center justify-between gap-3">
              <h3 className="font-heading text-base font-bold text-brand-navy">Pendidikan</h3>
              <button
                type="button"
                onClick={() => set("educations", [...data.educations, { institution: "", degree: "", major: "", period: "" }])}
                className="btn-outline px-3 py-1.5 text-xs"
              >
                <Plus className="h-4 w-4" /> Tambah pendidikan
              </button>
            </div>
            {data.educations.map((item, i) => (
              <div key={i} className="space-y-3 rounded-xl border border-line bg-surface-soft p-4">
                <div className="flex items-center justify-between">
                  <p className="text-xs font-bold text-brand-navy">Pendidikan {i + 1}</p>
                  {data.educations.length > 1 && (
                    <button
                      type="button"
                      onClick={() => set("educations", data.educations.filter((_, idx) => idx !== i))}
                      className="inline-flex items-center gap-1 text-xs font-semibold text-danger hover:underline"
                    >
                      <Trash2 className="h-3.5 w-3.5" /> Hapus
                    </button>
                  )}
                </div>
                <div className="grid gap-3 sm:grid-cols-2">
                  <TextField label="Institusi" value={item.institution} onChange={(v) => set("educations", updateItem<CvEducation>(data.educations, i, { institution: v }))} />
                  <TextField label="Jenjang" value={item.degree} onChange={(v) => set("educations", updateItem<CvEducation>(data.educations, i, { degree: v }))} placeholder="Contoh: S1" />
                  <TextField label="Jurusan" value={item.major} onChange={(v) => set("educations", updateItem<CvEducation>(data.educations, i, { major: v }))} />
                  <TextField label="Periode" value={item.period} onChange={(v) => set("educations", updateItem<CvEducation>(data.educations, i, { period: v }))} placeholder="Contoh: 2018 – 2022" />
                </div>
              </div>
            ))}
          </section>

          <section className="card-base space-y-4 p-5 sm:p-6">
            <div className="flex items-center justify-between gap-3">
              <h3 className="font-heading text-base font-bold text-brand-navy">Proyek / portofolio</h3>
              <button
                type="button"
                onClick={() => set("projects", [...data.projects, { name: "", role: "", period: "", description: "", link: "" }])}
                className="btn-outline px-3 py-1.5 text-xs"
              >
                <Plus className="h-4 w-4" /> Tambah proyek
              </button>
            </div>
            {data.projects.map((item, i) => (
              <div key={i} className="space-y-3 rounded-xl border border-line bg-surface-soft p-4">
                <div className="flex items-center justify-between">
                  <p className="text-xs font-bold text-brand-navy">Proyek {i + 1}</p>
                  {data.projects.length > 1 && (
                    <button
                      type="button"
                      onClick={() => set("projects", data.projects.filter((_, idx) => idx !== i))}
                      className="inline-flex items-center gap-1 text-xs font-semibold text-danger hover:underline"
                    >
                      <Trash2 className="h-3.5 w-3.5" /> Hapus
                    </button>
                  )}
                </div>
                <div className="grid gap-3 sm:grid-cols-2">
                  <TextField label="Nama proyek" value={item.name} onChange={(v) => set("projects", updateItem<CvProject>(data.projects, i, { name: v }))} />
                  <TextField label="Peran" value={item.role} onChange={(v) => set("projects", updateItem<CvProject>(data.projects, i, { role: v }))} />
                  <TextField label="Periode" value={item.period} onChange={(v) => set("projects", updateItem<CvProject>(data.projects, i, { period: v }))} />
                  <TextField label="Tautan" value={item.link} onChange={(v) => set("projects", updateItem<CvProject>(data.projects, i, { link: v }))} placeholder="https://..." />
                </div>
                <div>
                  <label className="label-base">Deskripsi singkat</label>
                  <textarea
                    rows={2}
                    value={item.description}
                    onChange={(e) => set("projects", updateItem<CvProject>(data.projects, i, { description: e.target.value }))}
                    className="input-base resize-y py-2.5"
                  />
                </div>
              </div>
            ))}
          </section>

          <section className="card-base space-y-4 p-5 sm:p-6">
            <h3 className="font-heading text-base font-bold text-brand-navy">Keahlian, bahasa, dan sertifikasi</h3>
            <TextField label="Keahlian (pisahkan dengan koma)" value={data.skills} onChange={(v) => set("skills", v)} placeholder="Contoh: Microsoft Excel, Komunikasi" />
            <TextField label="Bahasa (pisahkan dengan koma)" value={data.languages} onChange={(v) => set("languages", v)} placeholder="Contoh: Indonesia (Aktif), Inggris (Menengah)" />
            <TextField label="Sertifikasi (pisahkan dengan koma)" value={data.certifications} onChange={(v) => set("certifications", v)} placeholder="Contoh: Sertifikat Microsoft Office (2022)" />
            <div className="rounded-xl border border-line bg-surface-soft p-4 text-xs text-ink-secondary">
              <p className="flex items-center gap-2 font-semibold text-brand-navy"><FileText className="h-4 w-4" /> Draf tersimpan otomatis di perangkat ini</p>
              <p className="mt-1.5">Draf tetap tersedia setelah browser ditutup. Gunakan hanya pada perangkat pribadi. Tombol Kosongkan menghapus draf tersimpan.</p>
            </div>
          </section>
        </div>

        <div className="lg:sticky lg:top-24 lg:self-start">
          <div className="card-base overflow-hidden">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line bg-surface-soft px-5 py-3">
              <div>
                <p className="text-xs font-bold text-brand-navy">3. Pratinjau CV</p>
                <p className="text-[11px] text-ink-secondary">Template: {template.name}</p>
              </div>
              <div className="flex gap-2">
                <button type="button" onClick={downloadHtml} className="btn-outline px-3 py-1.5 text-xs"><Download className="h-3.5 w-3.5" /> Unduh HTML</button>
                <button type="button" onClick={printCv} className="btn-primary px-3 py-1.5 text-xs"><Printer className="h-3.5 w-3.5" /> Cetak</button>
              </div>
            </div>
            <div className="max-h-[75vh] overflow-auto bg-[#EEF2F7] p-3 sm:p-5" aria-live="polite">
              <div className="mx-auto w-fit shadow-lg ring-1 ring-black/5" dangerouslySetInnerHTML={{ __html: buildCvBodyHtml(data) }} />
            </div>
            <div className="border-t border-line bg-white px-5 py-3 text-[11px] leading-relaxed text-ink-secondary">
              <p>Pratinjau dapat memanjang sesuai isi. Hasil cetak dibagi ke halaman A4; periksa pratinjau cetak sebelum menyimpan.</p>
              <p className="mt-2 font-semibold text-brand-navy">Tips sebelum mengirim CV</p>
              <ul className="mt-1 list-disc space-y-1 pl-4">
                <li>Gunakan pengalaman dan keahlian yang relevan dengan posisi yang dituju.</li>
                <li>Periksa ejaan, kontak, serta tautan portofolio.</li>
                <li>Pada dialog cetak, gunakan A4, skala 100%, dan matikan header/footer browser.</li>
                <li>Jika isi terlalu panjang, ringkas uraian atau gunakan beberapa halaman. Tidak ada jaminan CV diterima oleh setiap sistem rekrutmen.</li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function TextField({
  label,
  value,
  onChange,
  placeholder,
  type = "text",
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  type?: string;
}) {
  return (
    <div>
      <label className="label-base">{label}</label>
      <input
        type={type}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="input-base py-2.5"
      />
    </div>
  );
}

function TemplateThumb({ id, active }: { id: CvTemplateId; active: boolean }) {
  const bar = active ? "bg-brand-primary/70" : "bg-slate-300";
  const soft = active ? "bg-brand-primary/20" : "bg-slate-200";
  if (id === "profesional-biru") {
    return (
      <div className="flex h-14 overflow-hidden rounded-md border border-line bg-white">
        <div className={`w-1/3 ${active ? "bg-brand-primary" : "bg-slate-500"}`} />
        <div className="flex-1 space-y-1 p-1.5">
          <div className={`h-1.5 w-3/4 rounded ${bar}`} />
          <div className={`h-1 w-full rounded ${soft}`} />
          <div className={`h-1 w-5/6 rounded ${soft}`} />
          <div className={`h-1 w-2/3 rounded ${soft}`} />
        </div>
      </div>
    );
  }
  if (id === "editorial") {
    return (
      <div className="h-14 overflow-hidden rounded-md border border-line bg-white">
        <div className={`h-5 w-full ${active ? "bg-brand-primary" : "bg-slate-500"}`} />
        <div className="space-y-1 p-1.5">
          <div className={`h-1.5 w-2/3 rounded ${bar}`} />
          <div className={`h-1 w-full rounded ${soft}`} />
          <div className={`h-1 w-4/5 rounded ${soft}`} />
        </div>
      </div>
    );
  }
  return (
    <div className="h-14 space-y-1 overflow-hidden rounded-md border border-line bg-white p-1.5">
      <div className={`mx-auto h-2 w-2/3 rounded ${bar}`} />
      <div className={`mx-auto h-1 w-1/2 rounded ${soft}`} />
      <div className={`mt-1.5 h-1 w-full rounded ${soft}`} />
      <div className={`h-1 w-full rounded ${soft}`} />
      <div className={`h-1 w-4/5 rounded ${soft}`} />
    </div>
  );
}
