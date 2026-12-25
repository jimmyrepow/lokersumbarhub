"use client";

import { useState } from "react";
import { ShieldCheck } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/components/ui/toast";
import { LOCATIONS } from "@/lib/constants";
import type { Company } from "@/lib/types";

export function CompanyProfileForm({ company }: { company: Company }) {
  const { toast } = useToast();
  const [form, setForm] = useState({
    name: company.name,
    industry: company.industry === "Belum diisi" ? "" : company.industry,
    location: company.location === "Belum diisi" ? "" : company.location,
    address: company.address === "Belum diisi" ? "" : company.address,
    website: company.website ?? "",
    phone: company.phone,
    picName: company.picName,
    description: company.description,
  });
  const [verification, setVerification] = useState({ businessLicense: "", npwp: "", documentNote: "" });
  const [busy, setBusy] = useState(false);
  const [verifyBusy, setVerifyBusy] = useState(false);

  async function save(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    try {
      const res = await fetch("/api/companies", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const json = await res.json();
      if (!json.ok) {
        const detail = json.fieldErrors ? Object.values(json.fieldErrors).join(", ") : "";
        throw new Error(detail || json.error);
      }
      toast("Profil perusahaan berhasil disimpan.");
    } catch (err) {
      toast(err instanceof Error ? err.message : "Gagal menyimpan profil.", "error");
    } finally {
      setBusy(false);
    }
  }

  async function requestVerification(e: React.FormEvent) {
    e.preventDefault();
    setVerifyBusy(true);
    try {
      const res = await fetch("/api/companies", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "request_verification", ...verification }),
      });
      const json = await res.json();
      if (!json.ok) {
        const detail = json.fieldErrors ? Object.values(json.fieldErrors).join(", ") : "";
        throw new Error(detail || json.error);
      }
      toast("Permintaan verifikasi dikirim.");
      setVerification({ businessLicense: "", npwp: "", documentNote: "" });
    } catch (err) {
      toast(err instanceof Error ? err.message : "Gagal mengajukan verifikasi.", "error");
    } finally {
      setVerifyBusy(false);
    }
  }

  return (
    <div className="space-y-6">
      <div className="card-base flex flex-wrap items-center justify-between gap-3 p-5">
        <div>
          <p className="text-sm font-bold text-brand-navy">Status Verifikasi Perusahaan</p>
          <p className="mt-0.5 text-xs text-ink-secondary">Verifikasi memerlukan peninjauan manual oleh admin sebelum badge terverifikasi ditampilkan.</p>
        </div>
        <Badge variant={company.verified ? "success" : company.verificationStatus === "pending" ? "orange" : company.verificationStatus === "rejected" ? "danger" : "neutral"}>
          {company.verified ? "Terverifikasi" : company.verificationStatus === "pending" ? "Menunggu Verifikasi" : company.verificationStatus === "rejected" ? "Ditolak" : "Belum Terverifikasi"}
        </Badge>
      </div>

      <form onSubmit={save} className="card-base p-6">
        <h2 className="font-heading text-base font-bold text-brand-navy">Profil Perusahaan</h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          {[
            { key: "name", label: "Nama Perusahaan", placeholder: "PT Contoh Indonesia" },
            { key: "industry", label: "Bidang Industri", placeholder: "Perdagangan, Pendidikan, Teknologi…" },
            { key: "phone", label: "Nomor Telepon / WhatsApp", placeholder: "08xxxxxxxxxx" },
            { key: "picName", label: "Nama Penanggung Jawab (PIC)", placeholder: "Nama lengkap PIC" },
            { key: "website", label: "Situs Web (opsional)", placeholder: "https://perusahaan.co.id" },
          ].map(({ key, label, placeholder }) => (
            <div key={key}>
              <label className="label-base">{label}</label>
              <input
                required={key !== "website"}
                type={key === "website" ? "url" : "text"}
                value={form[key as keyof typeof form]}
                onChange={(e) => setForm({ ...form, [key]: e.target.value })}
                className="input-base"
                placeholder={placeholder}
              />
            </div>
          ))}
          <div>
            <label className="label-base">Kota / Kabupaten</label>
            <select required value={form.location} onChange={(e) => setForm({ ...form, location: e.target.value })} className="input-base">
              <option value="">Pilih lokasi</option>
              {LOCATIONS.map((loc) => (
                <option key={loc.id} value={loc.name}>{loc.name}</option>
              ))}
            </select>
          </div>
          <div className="sm:col-span-2">
            <label className="label-base">Alamat Lengkap</label>
            <input required value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} className="input-base" placeholder="Jalan, nomor, kelurahan, kecamatan" />
          </div>
          <div className="sm:col-span-2">
            <label className="label-base">Deskripsi Perusahaan</label>
            <textarea required rows={5} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} className="input-base resize-y" />
          </div>
        </div>
        <div className="mt-5 flex justify-end">
          <button type="submit" disabled={busy} className="btn-primary px-7">{busy ? "Menyimpan…" : "Simpan Profil"}</button>
        </div>
      </form>

      {!company.verified && company.verificationStatus !== "pending" && (
        <form onSubmit={requestVerification} className="card-base p-6">
          <div className="flex items-center gap-2">
            <ShieldCheck className="h-5 w-5 text-brand-primary" />
            <h2 className="font-heading text-base font-bold text-brand-navy">Ajukan Verifikasi</h2>
          </div>
          <p className="mt-1 text-xs text-ink-secondary">Isi data izin usaha untuk membantu admin memverifikasi keabsahan perusahaan Anda.</p>
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <div>
              <label className="label-base">Nomor Izin Usaha / NIB</label>
              <input required minLength={5} value={verification.businessLicense} onChange={(e) => setVerification({ ...verification, businessLicense: e.target.value })} className="input-base" />
            </div>
            <div>
              <label className="label-base">NPWP (opsional)</label>
              <input value={verification.npwp} onChange={(e) => setVerification({ ...verification, npwp: e.target.value })} className="input-base" />
            </div>
            <div className="sm:col-span-2">
              <label className="label-base">Catatan Tambahan (opsional)</label>
              <textarea rows={3} value={verification.documentNote} onChange={(e) => setVerification({ ...verification, documentNote: e.target.value })} className="input-base resize-y" />
            </div>
          </div>
          <div className="mt-5 flex justify-end">
            <button type="submit" disabled={verifyBusy} className="btn-outline">{verifyBusy ? "Mengirim…" : "Kirim Permintaan Verifikasi"}</button>
          </div>
        </form>
      )}
    </div>
  );
}
