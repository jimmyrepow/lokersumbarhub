"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Eye, Save, Send } from "lucide-react";
import { Modal } from "@/components/ui/modal";
import { useToast } from "@/components/ui/toast";
import { EDUCATION_LEVELS, EMPLOYMENT_TYPES, LOCATIONS, WORK_ARRANGEMENTS } from "@/lib/constants";
import type { Job, JobCategory } from "@/lib/types";

function defaultDeadline() {
  const d = new Date();
  d.setDate(d.getDate() + 30);
  return d.toISOString().slice(0, 10);
}

type FormState = {
  title: string;
  categoryId: string;
  location: string;
  addressDetail: string;
  employmentType: string;
  workArrangement: string;
  salaryMin: string;
  salaryMax: string;
  education: string;
  experienceMin: string;
  description: string;
  responsibilities: string;
  requirements: string;
  skills: string;
  benefits: string;
  workingSchedule: string;
  deadline: string;
  applicationMethod: "platform" | "external";
  externalUrl: string;
};

function toLines(text: string) {
  return text.split("\n").map((s) => s.trim()).filter(Boolean);
}

export function JobPostForm({ categories, initialJob }: { categories: JobCategory[]; initialJob?: Job }) {
  const { toast } = useToast();
  const router = useRouter();
  const [form, setForm] = useState<FormState>({
    title: initialJob?.title ?? "",
    categoryId: initialJob?.categoryId ?? categories[0]?.id ?? "",
    location: initialJob?.location ?? LOCATIONS[0].name,
    addressDetail: initialJob?.addressDetail ?? "",
    employmentType: initialJob?.employmentType ?? "Full Time",
    workArrangement: initialJob?.workArrangement ?? "on-site",
    salaryMin: initialJob?.salaryMin ? String(initialJob.salaryMin) : "",
    salaryMax: initialJob?.salaryMax ? String(initialJob.salaryMax) : "",
    education: initialJob?.education ?? "S1",
    experienceMin: String(initialJob?.experienceMin ?? 0),
    description: initialJob?.description ?? "",
    responsibilities: initialJob?.responsibilities.join("\n") ?? "",
    requirements: initialJob?.requirements.join("\n") ?? "",
    skills: initialJob?.skills.join(", ") ?? "",
    benefits: initialJob?.benefits.join("\n") ?? "",
    workingSchedule: initialJob?.workingSchedule ?? "Senin–Jumat, 08.00–17.00 WIB",
    deadline: initialJob?.deadline ? initialJob.deadline.slice(0, 10) : defaultDeadline(),
    applicationMethod: initialJob?.applicationMethod ?? "platform",
    externalUrl: initialJob?.externalUrl ?? "",
  });
  const [busy, setBusy] = useState<"draft" | "submit" | null>(null);
  const [preview, setPreview] = useState(false);

  function set<K extends keyof FormState>(key: K, value: FormState[K]) {
    setForm((prev) => ({ ...prev, [key]: value }));
  }

  function payload(submit: boolean) {
    return {
      ...form,
      salaryMin: form.salaryMin ? Number(form.salaryMin) : null,
      salaryMax: form.salaryMax ? Number(form.salaryMax) : null,
      experienceMin: Number(form.experienceMin) || 0,
      responsibilities: toLines(form.responsibilities),
      requirements: toLines(form.requirements),
      skills: toLines(form.skills.replace(/,/g, "\n")),
      benefits: toLines(form.benefits),
      submit,
    };
  }

  async function save(submit: boolean) {
    setBusy(submit ? "submit" : "draft");
    try {
      const res = await fetch(initialJob ? `/api/jobs/${initialJob.id}` : "/api/jobs", {
        method: initialJob ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload(submit)),
      });
      const json = await res.json();
      if (!json.ok) throw new Error(Object.values(json.fieldErrors ?? {}).join(", ") || json.error || "Gagal menyimpan lowongan.");
      toast(json.data?.message ?? "Lowongan berhasil disimpan.");
      if (initialJob) {
        router.refresh();
      } else {
        router.push("/employer/lowongan");
        router.refresh();
      }
    } catch (err) {
      toast(err instanceof Error ? err.message : "Gagal menyimpan lowongan.", "error");
    } finally {
      setBusy(null);
    }
  }

  return (
    <div className="space-y-6">
      <div className="card-base p-6">
        <h2 className="font-heading text-base font-bold text-brand-navy">Informasi Posisi</h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <label className="label-base">Judul Lowongan</label>
            <input value={form.title} onChange={(e) => set("title", e.target.value)} className="input-base" placeholder="Contoh: Staf Administrasi Kantor Cabang Padang" />
          </div>
          <div>
            <label className="label-base">Kategori</label>
            <select value={form.categoryId} onChange={(e) => set("categoryId", e.target.value)} className="input-base">
              {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
          </div>
          <div>
            <label className="label-base">Lokasi Kerja</label>
            <select value={form.location} onChange={(e) => set("location", e.target.value)} className="input-base">
              {LOCATIONS.map((l) => <option key={l.id} value={l.name}>{l.name}</option>)}
            </select>
          </div>
          <div className="sm:col-span-2">
            <label className="label-base">Alamat Detail / Patokan (opsional)</label>
            <input value={form.addressDetail} onChange={(e) => set("addressDetail", e.target.value)} className="input-base" placeholder="Contoh: Jl. Khatib Sulaiman No. 12, Padang" />
          </div>
          <div>
            <label className="label-base">Jenis Pekerjaan</label>
            <select value={form.employmentType} onChange={(e) => set("employmentType", e.target.value)} className="input-base">
              {EMPLOYMENT_TYPES.map((t) => <option key={t} value={t}>{t}</option>)}
            </select>
          </div>
          <div>
            <label className="label-base">Sistem Kerja</label>
            <select value={form.workArrangement} onChange={(e) => set("workArrangement", e.target.value)} className="input-base">
              {WORK_ARRANGEMENTS.map((w) => <option key={w.value} value={w.value}>{w.label}</option>)}
            </select>
          </div>
          <div>
            <label className="label-base">Gaji Minimum / Bulan (Rp, opsional)</label>
            <input type="number" min={0} value={form.salaryMin} onChange={(e) => set("salaryMin", e.target.value)} className="input-base" placeholder="3000000" />
          </div>
          <div>
            <label className="label-base">Gaji Maksimum / Bulan (Rp, opsional)</label>
            <input type="number" min={0} value={form.salaryMax} onChange={(e) => set("salaryMax", e.target.value)} className="input-base" placeholder="5000000" />
          </div>
          <div>
            <label className="label-base">Pendidikan Minimal</label>
            <select value={form.education} onChange={(e) => set("education", e.target.value)} className="input-base">
              {EDUCATION_LEVELS.map((ed) => <option key={ed} value={ed}>{ed}</option>)}
            </select>
          </div>
          <div>
            <label className="label-base">Pengalaman Minimal (tahun)</label>
            <input type="number" min={0} max={40} value={form.experienceMin} onChange={(e) => set("experienceMin", e.target.value)} className="input-base" />
          </div>
          <div>
            <label className="label-base">Jadwal Kerja</label>
            <input value={form.workingSchedule} onChange={(e) => set("workingSchedule", e.target.value)} className="input-base" />
          </div>
          <div>
            <label className="label-base">Batas Pendaftaran</label>
            <input type="date" required value={form.deadline} onChange={(e) => set("deadline", e.target.value)} className="input-base" />
          </div>
        </div>
      </div>

      <div className="card-base p-6">
        <h2 className="font-heading text-base font-bold text-brand-navy">Detail Lowongan</h2>
        <div className="mt-4 space-y-4">
          <div>
            <label className="label-base">Deskripsi Pekerjaan (minimal 30 karakter)</label>
            <textarea rows={5} value={form.description} onChange={(e) => set("description", e.target.value)} className="input-base resize-y" placeholder="Jelaskan gambaran umum peran, lingkungan kerja, dan tujuan posisi ini…" />
          </div>
          <div>
            <label className="label-base">Tanggung Jawab (satu per baris)</label>
            <textarea rows={4} value={form.responsibilities} onChange={(e) => set("responsibilities", e.target.value)} className="input-base resize-y" placeholder={"Mengelola administrasi harian\nMenyusun laporan bulanan"} />
          </div>
          <div>
            <label className="label-base">Persyaratan (satu per baris)</label>
            <textarea rows={4} value={form.requirements} onChange={(e) => set("requirements", e.target.value)} className="input-base resize-y" placeholder={"Pendidikan minimal SMA/SMK\nMenguasai Microsoft Excel"} />
          </div>
          <div>
            <label className="label-base">Keterampilan (pisahkan koma)</label>
            <input value={form.skills} onChange={(e) => set("skills", e.target.value)} className="input-base" placeholder="Administrasi, Excel, Komunikasi" />
          </div>
          <div>
            <label className="label-base">Benefit / Tunjangan (satu per baris, opsional)</label>
            <textarea rows={3} value={form.benefits} onChange={(e) => set("benefits", e.target.value)} className="input-base resize-y" placeholder={"BPJS Ketenagakerjaan\nUang makan"} />
          </div>
        </div>
      </div>

      <div className="card-base p-6">
        <h2 className="font-heading text-base font-bold text-brand-navy">Metode Pendaftaran</h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <div>
            <label className="label-base">Cara Melamar</label>
            <select value={form.applicationMethod} onChange={(e) => set("applicationMethod", e.target.value as "platform" | "external")} className="input-base">
              <option value="platform">Melamar melalui LokerSumbarHub (Disarankan)</option>
              <option value="external">Tautan pendaftaran eksternal</option>
            </select>
          </div>
          {form.applicationMethod === "external" && (
            <div>
              <label className="label-base">URL Pendaftaran</label>
              <input type="url" value={form.externalUrl} onChange={(e) => set("externalUrl", e.target.value)} className="input-base" placeholder="https://..." />
            </div>
          )}
        </div>
        <div className="rounded-xl bg-surface-soft p-4 text-xs leading-relaxed text-ink-secondary">
          Setiap lowongan baru akan diperiksa admin sebelum tayang. Lowongan tidak boleh meminta biaya pendaftaran atau informasi sensitif yang tidak relevan.
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-end gap-2">
        <button type="button" onClick={() => setPreview(true)} className="btn-outline"><Eye className="h-4 w-4" /> Pratinjau</button>
        <button type="button" onClick={() => save(false)} disabled={busy !== null} className="btn-outline"><Save className="h-4 w-4" /> {busy === "draft" ? "Menyimpan…" : "Simpan Draf"}</button>
        <button type="button" onClick={() => save(true)} disabled={busy !== null} className="btn-primary"><Send className="h-4 w-4" /> {busy === "submit" ? "Mengirim…" : "Kirim untuk Moderasi"}</button>
      </div>

      <Modal open={preview} onClose={() => setPreview(false)} title="Pratinjau Lowongan" className="sm:max-w-2xl">
        <div className="space-y-4 text-sm">
          <div>
            <h3 className="font-heading text-lg font-bold text-brand-navy">{form.title || "Judul Lowongan"}</h3>
            <p className="mt-1 text-xs text-ink-secondary">{form.location} · {form.employmentType} · {form.workArrangement} · {form.education}</p>
          </div>
          <p className="whitespace-pre-line text-xs leading-relaxed text-ink-secondary">{form.description || "Deskripsi belum diisi."}</p>
          <div>
            <p className="text-xs font-bold text-brand-navy">Tanggung Jawab</p>
            <ul className="mt-1 list-disc space-y-1 pl-5 text-xs text-ink-secondary">{toLines(form.responsibilities).map((x, i) => <li key={i}>{x}</li>)}</ul>
          </div>
          <div>
            <p className="text-xs font-bold text-brand-navy">Persyaratan</p>
            <ul className="mt-1 list-disc space-y-1 pl-5 text-xs text-ink-secondary">{toLines(form.requirements).map((x, i) => <li key={i}>{x}</li>)}</ul>
          </div>
        </div>
      </Modal>
    </div>
  );
}
