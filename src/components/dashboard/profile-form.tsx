"use client";

import { useState } from "react";
import { Plus, Trash2 } from "lucide-react";
import { useToast } from "@/components/ui/toast";
import type { JobSeekerProfile } from "@/lib/types";

type Props = { initialProfile: JobSeekerProfile | null; fullName: string; email: string };

export function ProfileForm({ initialProfile, fullName, email }: Props) {
  const { toast } = useToast();
  const [form, setForm] = useState<JobSeekerProfile>(
    initialProfile ?? {
      userId: "",
      fullName,
      phone: "",
      address: "",
      city: "",
      headline: "",
      summary: "",
      education: [],
      experience: [],
      skills: [],
      certifications: [],
      preferredCategories: [],
      preferredLocations: [],
      updatedAt: new Date().toISOString(),
    }
  );
  const [skillInput, setSkillInput] = useState("");
  const [certInput, setCertInput] = useState("");
  const [busy, setBusy] = useState(false);

  function addListItem(key: "education" | "experience", item: Record<string, string>) {
    setForm((prev) => ({ ...prev, [key]: [...prev[key], item] as never }));
  }

  function removeListItem(key: "education" | "experience", index: number) {
    setForm((prev) => ({ ...prev, [key]: prev[key].filter((_, i) => i !== index) as never }));
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    try {
      const res = await fetch("/api/profile", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const json = await res.json();
      if (!json.ok) throw new Error(json.error);
      toast("Profil berhasil disimpan.");
    } catch (err) {
      toast(err instanceof Error ? err.message : "Gagal menyimpan profil.", "error");
    } finally {
      setBusy(false);
    }
  }

  return (
    <form onSubmit={submit} className="space-y-6">
      <section className="card-base p-6">
        <h2 className="font-heading text-base font-bold text-brand-navy">Informasi Pribadi</h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <div>
            <label className="label-base">Nama Lengkap</label>
            <input required value={form.fullName} onChange={(e) => setForm({ ...form, fullName: e.target.value })} className="input-base" />
          </div>
          <div>
            <label className="label-base">Email (tidak dapat diubah)</label>
            <input value={email} disabled className="input-base" />
          </div>
          <div>
            <label className="label-base">Nomor Telepon</label>
            <input value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} className="input-base" placeholder="08xxxxxxxxxx" />
          </div>
          <div>
            <label className="label-base">Kota / Kabupaten Domisili</label>
            <input value={form.city} onChange={(e) => setForm({ ...form, city: e.target.value })} className="input-base" placeholder="Kota Padang" />
          </div>
          <div className="sm:col-span-2">
            <label className="label-base">Alamat</label>
            <input value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} className="input-base" />
          </div>
          <div className="sm:col-span-2">
            <label className="label-base">Headline Profesional</label>
            <input value={form.headline} onChange={(e) => setForm({ ...form, headline: e.target.value })} className="input-base" placeholder="Contoh: Fresh Graduate Administrasi & Layanan Pelanggan" />
          </div>
          <div className="sm:col-span-2">
            <label className="label-base">Ringkasan Singkat</label>
            <textarea rows={4} value={form.summary} onChange={(e) => setForm({ ...form, summary: e.target.value })} className="input-base resize-y" placeholder="Ceritakan secara singkat keahlian dan tujuan karier Anda…" />
          </div>
          <div>
            <label className="label-base">Portofolio URL</label>
            <input value={form.portfolioUrl ?? ""} onChange={(e) => setForm({ ...form, portfolioUrl: e.target.value })} className="input-base" placeholder="https://..." />
          </div>
          <div>
            <label className="label-base">LinkedIn URL</label>
            <input value={form.linkedinUrl ?? ""} onChange={(e) => setForm({ ...form, linkedinUrl: e.target.value })} className="input-base" placeholder="https://linkedin.com/in/..." />
          </div>
        </div>
      </section>

      <section className="card-base p-6">
        <h2 className="font-heading text-base font-bold text-brand-navy">Keterampilan & Sertifikasi</h2>
        <div className="mt-4 grid gap-6 sm:grid-cols-2">
          <div>
            <label className="label-base">Keterampilan</label>
            <div className="flex gap-2">
              <input value={skillInput} onChange={(e) => setSkillInput(e.target.value)} className="input-base py-2" placeholder="Tambah keterampilan" />
              <button type="button" onClick={() => { if (skillInput.trim()) { setForm({ ...form, skills: [...form.skills, skillInput.trim()] }); setSkillInput(""); } }} className="btn-outline px-3 py-2"><Plus className="h-4 w-4" /></button>
            </div>
            <div className="mt-2 flex flex-wrap gap-1.5">
              {form.skills.map((s, i) => (
                <button key={`${s}-${i}`} type="button" onClick={() => setForm({ ...form, skills: form.skills.filter((_, idx) => idx !== i) })} className="inline-flex items-center gap-1 rounded-lg bg-brand-soft px-2.5 py-1 text-xs font-semibold text-brand-primary">
                  {s} <Trash2 className="h-3 w-3" />
                </button>
              ))}
            </div>
          </div>
          <div>
            <label className="label-base">Sertifikasi</label>
            <div className="flex gap-2">
              <input value={certInput} onChange={(e) => setCertInput(e.target.value)} className="input-base py-2" placeholder="Tambah sertifikasi" />
              <button type="button" onClick={() => { if (certInput.trim()) { setForm({ ...form, certifications: [...form.certifications, certInput.trim()] }); setCertInput(""); } }} className="btn-outline px-3 py-2"><Plus className="h-4 w-4" /></button>
            </div>
            <div className="mt-2 flex flex-wrap gap-1.5">
              {form.certifications.map((s, i) => (
                <button key={`${s}-${i}`} type="button" onClick={() => setForm({ ...form, certifications: form.certifications.filter((_, idx) => idx !== i) })} className="inline-flex items-center gap-1 rounded-lg bg-surface-soft px-2.5 py-1 text-xs font-semibold text-ink">
                  {s} <Trash2 className="h-3 w-3" />
                </button>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="card-base p-6">
        <div className="flex items-center justify-between">
          <h2 className="font-heading text-base font-bold text-brand-navy">Pendidikan</h2>
          <button
            type="button"
            onClick={() => addListItem("education", { institution: "", degree: "", major: "", startYear: "", endYear: "" })}
            className="inline-flex items-center gap-1 text-xs font-semibold text-brand-primary hover:underline"
          >
            <Plus className="h-4 w-4" /> Tambah Pendidikan
          </button>
        </div>
        <div className="mt-4 space-y-3">
          {form.education.length === 0 && <p className="text-xs text-ink-secondary">Belum ada data pendidikan.</p>}
          {form.education.map((ed, i) => (
            <div key={i} className="rounded-xl border border-line p-4">
              <div className="grid gap-3 sm:grid-cols-2">
                <input value={ed.institution} onChange={(e) => setForm({ ...form, education: form.education.map((x, idx) => idx === i ? { ...x, institution: e.target.value } : x) })} placeholder="Nama institusi" className="input-base py-2" />
                <input value={ed.degree} onChange={(e) => setForm({ ...form, education: form.education.map((x, idx) => idx === i ? { ...x, degree: e.target.value } : x) })} placeholder="Jenjang (S1/D3/SMA)" className="input-base py-2" />
                <input value={ed.major} onChange={(e) => setForm({ ...form, education: form.education.map((x, idx) => idx === i ? { ...x, major: e.target.value } : x) })} placeholder="Jurusan" className="input-base py-2" />
                <div className="flex gap-2">
                  <input value={ed.startYear} onChange={(e) => setForm({ ...form, education: form.education.map((x, idx) => idx === i ? { ...x, startYear: e.target.value } : x) })} placeholder="Mulai" className="input-base py-2" />
                  <input value={ed.endYear} onChange={(e) => setForm({ ...form, education: form.education.map((x, idx) => idx === i ? { ...x, endYear: e.target.value } : x) })} placeholder="Selesai" className="input-base py-2" />
                  <button type="button" onClick={() => removeListItem("education", i)} className="rounded-xl border border-line px-3 text-danger hover:bg-[#FDECEE]" aria-label="Hapus pendidikan"><Trash2 className="h-4 w-4" /></button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="card-base p-6">
        <div className="flex items-center justify-between">
          <h2 className="font-heading text-base font-bold text-brand-navy">Pengalaman Kerja</h2>
          <button
            type="button"
            onClick={() => addListItem("experience", { company: "", position: "", start: "", end: "", description: "" })}
            className="inline-flex items-center gap-1 text-xs font-semibold text-brand-primary hover:underline"
          >
            <Plus className="h-4 w-4" /> Tambah Pengalaman
          </button>
        </div>
        <div className="mt-4 space-y-3">
          {form.experience.length === 0 && <p className="text-xs text-ink-secondary">Belum ada data pengalaman kerja.</p>}
          {form.experience.map((exp, i) => (
            <div key={i} className="rounded-xl border border-line p-4">
              <div className="grid gap-3 sm:grid-cols-2">
                <input value={exp.company} onChange={(e) => setForm({ ...form, experience: form.experience.map((x, idx) => idx === i ? { ...x, company: e.target.value } : x) })} placeholder="Nama perusahaan" className="input-base py-2" />
                <input value={exp.position} onChange={(e) => setForm({ ...form, experience: form.experience.map((x, idx) => idx === i ? { ...x, position: e.target.value } : x) })} placeholder="Posisi" className="input-base py-2" />
                <input value={exp.start} onChange={(e) => setForm({ ...form, experience: form.experience.map((x, idx) => idx === i ? { ...x, start: e.target.value } : x) })} placeholder="Mulai (contoh: Jan 2023)" className="input-base py-2" />
                <div className="flex gap-2">
                  <input value={exp.end} onChange={(e) => setForm({ ...form, experience: form.experience.map((x, idx) => idx === i ? { ...x, end: e.target.value } : x) })} placeholder="Selesai / Masih bekerja" className="input-base py-2" />
                  <button type="button" onClick={() => removeListItem("experience", i)} className="rounded-xl border border-line px-3 text-danger hover:bg-[#FDECEE]" aria-label="Hapus pengalaman"><Trash2 className="h-4 w-4" /></button>
                </div>
                <textarea value={exp.description} onChange={(e) => setForm({ ...form, experience: form.experience.map((x, idx) => idx === i ? { ...x, description: e.target.value } : x) })} rows={2} placeholder="Deskripsi tugas & pencapaian" className="input-base resize-y py-2 sm:col-span-2" />
              </div>
            </div>
          ))}
        </div>
      </section>

      <div className="flex justify-end">
        <button type="submit" disabled={busy} className="btn-primary px-8">{busy ? "Menyimpan…" : "Simpan Profil"}</button>
      </div>
    </form>
  );
}
