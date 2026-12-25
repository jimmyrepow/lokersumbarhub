import type { JobSeekerProfile } from "@/lib/types";

export type CvTemplateId = "ringkas" | "profesional-biru" | "klasik" | "kompak" | "editorial";

export interface CvTemplate {
  id: CvTemplateId;
  name: string;
  description: string;
  supportsPhoto: boolean;
}

export const CV_TEMPLATES: CvTemplate[] = [
  { id: "ringkas", name: "Ringkas", description: "Satu kolom yang sederhana, cocok untuk isi CV yang fokus pada pengalaman.", supportsPhoto: false },
  { id: "profesional-biru", name: "Profesional Biru", description: "Identitas biru dengan sidebar kontak dan keahlian. Foto bersifat opsional.", supportsPhoto: true },
  { id: "klasik", name: "Klasik", description: "Tipografi serif dan susunan formal untuk dokumen yang tenang dan mudah dibaca.", supportsPhoto: false },
  { id: "kompak", name: "Kompak", description: "Susunan rapat dengan pemisah bagian yang jelas untuk CV yang padat.", supportsPhoto: false },
  { id: "editorial", name: "Profesional Editorial", description: "Header biru elegan, hierarki informasi tegas, dan ruang putih yang nyaman dibaca.", supportsPhoto: false },
];

export interface CvExperience {
  position: string;
  company: string;
  period: string;
  description: string;
}

export interface CvEducation {
  institution: string;
  degree: string;
  major: string;
  period: string;
}

export interface CvProject {
  name: string;
  role: string;
  period: string;
  description: string;
  link: string;
}

export interface CvData {
  template: CvTemplateId;
  fullName: string;
  headline: string;
  email: string;
  phone: string;
  city: string;
  website: string;
  summary: string;
  photo: string;
  experiences: CvExperience[];
  educations: CvEducation[];
  projects: CvProject[];
  skills: string;
  languages: string;
  certifications: string;
}

export const CV_DRAFT_KEY = "lokersumbarhub-cv-draft-v1";
export const CV_MAX_PHOTO_BYTES = 2 * 1024 * 1024;
const MAX_LIST_ITEMS = 40;

export const EMPTY_CV_DATA: CvData = {
  template: "ringkas",
  fullName: "",
  headline: "",
  email: "",
  phone: "",
  city: "",
  website: "",
  summary: "",
  photo: "",
  experiences: [{ position: "", company: "", period: "", description: "" }],
  educations: [{ institution: "", degree: "", major: "", period: "" }],
  projects: [{ name: "", role: "", period: "", description: "", link: "" }],
  skills: "",
  languages: "",
  certifications: "",
};

export const SAMPLE_CV_DATA: CvData = {
  template: "ringkas",
  fullName: "Rani Putri Anggraini",
  headline: "Admin Operasional & Layanan Pelanggan",
  email: "rani.putri@contoh.id",
  phone: "0812-3456-7890",
  city: "Padang",
  website: "linkedin.com/in/raniputri",
  summary:
    "Admin operasional dengan 3 tahun pengalaman mengelola administrasi penjualan, laporan harian, dan layanan pelanggan. Teliti, terorganisir, dan terbiasa bekerja dengan target serta tenggat waktu.",
  photo: "",
  experiences: [
    {
      position: "Admin Operasional",
      company: "PT Sinar Nusantara Padang",
      period: "2023 – Sekarang",
      description:
        "- Mengelola faktur, surat jalan, dan arsip dokumen penjualan setiap hari.\n- Menyusun laporan stok bulanan untuk manajer cabang.\n- Menangani keluhan pelanggan melalui telepon dan pesan digital.",
    },
    {
      position: "Staff Layanan Pelanggan",
      company: "Koperasi Maju Bersama",
      period: "2021 – 2023",
      description: "- Melayani rata-rata 40 anggota per hari.\n- Mencatat transaksi ke sistem dan melakukan rekonsiliasi kas harian.",
    },
  ],
  educations: [
    { institution: "Universitas Andalas", degree: "S1", major: "Manajemen", period: "2017 – 2021" },
  ],
  projects: [
    {
      name: "Digitalisasi Arsip Penjualan",
      role: "PIC Proyek Internal",
      period: "2024",
      description: "Memindahkan arsip penjualan manual ke spreadsheet terstruktur dan mengurangi waktu pencarian dokumen menjadi 5 menit.",
      link: "",
    },
  ],
  skills: "Microsoft Excel, Administrasi Perkantoran, Input Data, Komunikasi, Manajemen Arsip",
  languages: "Bahasa Indonesia (Aktif), Inggris (Menengah)",
  certifications: "Sertifikat Microsoft Office Specialist (2022)",
};

function asString(value: unknown): string {
  return typeof value === "string" ? value : "";
}

export function initialCvData(profile: JobSeekerProfile | null, email = ""): CvData {
  if (!profile) return { ...EMPTY_CV_DATA, email };
  return {
    ...EMPTY_CV_DATA,
    fullName: profile.fullName ?? "",
    headline: profile.headline ?? "",
    email: email || "",
    phone: profile.phone ?? "",
    city: profile.city ?? "",
    website: profile.portfolioUrl ?? profile.linkedinUrl ?? "",
    summary: profile.summary ?? "",
    photo: profile.photoUrl ?? "",
    experiences: profile.experience.length
      ? profile.experience.map((e) => ({
          position: e.position ?? "",
          company: e.company ?? "",
          period: [e.start, e.end].filter(Boolean).join(" – "),
          description: e.description ?? "",
        }))
      : EMPTY_CV_DATA.experiences,
    educations: profile.education.length
      ? profile.education.map((e) => ({
          institution: e.institution ?? "",
          degree: e.degree ?? "",
          major: e.major ?? "",
          period: [e.startYear, e.endYear].filter(Boolean).join(" – "),
        }))
      : EMPTY_CV_DATA.educations,
    skills: (profile.skills ?? []).join(", "),
    certifications: (profile.certifications ?? []).join(", "),
  };
}

/** Parse a draft from localStorage or an uploaded JSON file. Returns null when invalid. */
export function parseCvDraft(raw: string): CvData | null {
  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch {
    return null;
  }
  if (!parsed || typeof parsed !== "object") return null;
  const obj = parsed as Record<string, unknown>;
  const template = CV_TEMPLATES.some((t) => t.id === obj.template) ? (obj.template as CvTemplateId) : EMPTY_CV_DATA.template;
  const experiences = Array.isArray(obj.experiences)
    ? obj.experiences.slice(0, MAX_LIST_ITEMS).map((item) => {
        const e = (item ?? {}) as Record<string, unknown>;
        return { position: asString(e.position), company: asString(e.company), period: asString(e.period), description: asString(e.description) };
      })
    : EMPTY_CV_DATA.experiences;
  const educations = Array.isArray(obj.educations)
    ? obj.educations.slice(0, MAX_LIST_ITEMS).map((item) => {
        const e = (item ?? {}) as Record<string, unknown>;
        return { institution: asString(e.institution), degree: asString(e.degree), major: asString(e.major), period: asString(e.period) };
      })
    : EMPTY_CV_DATA.educations;
  const projects = Array.isArray(obj.projects)
    ? obj.projects.slice(0, MAX_LIST_ITEMS).map((item) => {
        const e = (item ?? {}) as Record<string, unknown>;
        return { name: asString(e.name), role: asString(e.role), period: asString(e.period), description: asString(e.description), link: asString(e.link) };
      })
    : EMPTY_CV_DATA.projects;
  return {
    template,
    fullName: asString(obj.fullName),
    headline: asString(obj.headline),
    email: asString(obj.email),
    phone: asString(obj.phone),
    city: asString(obj.city),
    website: asString(obj.website),
    summary: asString(obj.summary),
    photo: typeof obj.photo === "string" && /^data:image\/(png|jpeg|webp);base64,/i.test(obj.photo) ? obj.photo : "",
    experiences: experiences.length ? experiences : EMPTY_CV_DATA.experiences,
    educations: educations.length ? educations : EMPTY_CV_DATA.educations,
    projects: projects.length ? projects : EMPTY_CV_DATA.projects,
    skills: asString(obj.skills),
    languages: asString(obj.languages),
    certifications: asString(obj.certifications),
  };
}

export function escapeHtml(text: string): string {
  return String(text ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c] ?? c));
}

function esc(text: string): string {
  return escapeHtml(text);
}

function splitList(value: string): string[] {
  return value
    .split(/[,\n;]/)
    .map((s) => s.trim())
    .filter(Boolean);
}

function contactLine(data: CvData): string {
  return [data.city, data.phone, data.email, data.website].filter((s) => s.trim()).map(esc).join(" · ");
}

function contactLines(data: CvData): string[] {
  return [data.phone, data.email, data.city, data.website].filter((s) => s.trim()).map(esc);
}

function section(title: string, body: string): string {
  return body ? `<section><h3 class="sec">${esc(title)}</h3>${body}</section>` : "";
}

function experienceHtml(items: CvExperience[]): string {
  return items
    .filter((e) => e.position.trim() || e.company.trim() || e.description.trim())
    .map(
      (e) =>
        `<div class="item"><div class="item-head"><strong>${esc(e.position || "Posisi")}</strong>${
          e.period.trim() ? `<span class="period">${esc(e.period)}</span>` : ""
        }</div>${e.company.trim() ? `<div class="org">${esc(e.company)}</div>` : ""}${
          e.description.trim() ? `<p class="desc">${esc(e.description)}</p>` : ""
        }</div>`,
    )
    .join("");
}

function educationHtml(items: CvEducation[]): string {
  return items
    .filter((e) => e.degree.trim() || e.major.trim() || e.institution.trim())
    .map((e) => {
      const title = [e.degree.trim(), e.major.trim()].filter(Boolean).join(" – ") || "Pendidikan";
      return `<div class="item"><div class="item-head"><strong>${esc(title)}</strong>${
        e.period.trim() ? `<span class="period">${esc(e.period)}</span>` : ""
      }</div>${e.institution.trim() ? `<div class="org">${esc(e.institution)}</div>` : ""}</div>`;
    })
    .join("");
}

function projectHtml(items: CvProject[]): string {
  return items
    .filter((p) => p.name.trim() || p.description.trim())
    .map(
      (p) =>
        `<div class="item"><div class="item-head"><strong>${esc(p.name || "Proyek")}</strong>${
          p.period.trim() ? `<span class="period">${esc(p.period)}</span>` : ""
        }</div>${p.role.trim() ? `<div class="org">${esc(p.role)}</div>` : ""}${
          p.description.trim() ? `<p class="desc">${esc(p.description)}</p>` : ""
        }${p.link.trim() ? `<p class="link">${esc(p.link)}</p>` : ""}</div>`,
    )
    .join("");
}

function listBlock(label: string, value: string): string {
  const items = splitList(value);
  if (!items.length) return "";
  return `<h3 class="side-title">${esc(label)}</h3><p class="side-text">${items.map(esc).join(" · ")}</p>`;
}

function mainSections(data: CvData): string {
  return [
    section("Ringkasan Profil", data.summary.trim() ? `<p class="desc">${esc(data.summary)}</p>` : ""),
    section("Pengalaman", experienceHtml(data.experiences)),
    section("Pendidikan", educationHtml(data.educations)),
    section("Proyek / Portofolio", projectHtml(data.projects)),
    section("Keahlian", data.skills.trim() ? `<p class="chips">${splitList(data.skills).map(esc).join(" · ") || esc(data.skills)}</p>` : ""),
    section("Bahasa", data.languages.trim() ? `<p class="chips">${splitList(data.languages).map(esc).join(" · ") || esc(data.languages)}</p>` : ""),
    section("Sertifikasi", data.certifications.trim() ? `<p class="chips">${splitList(data.certifications).map(esc).join(" · ") || esc(data.certifications)}</p>` : ""),
  ].join("");
}

export function buildCvBodyHtml(data: CvData): string {
  const name = esc(data.fullName || "Nama Lengkap");
  const role = data.headline.trim() ? `<p class="role">${esc(data.headline)}</p>` : "";
  const rawPhoto = data.photo.trim();
  const photoSrc = /^(data:image\/(png|jpeg|webp);base64,|https?:\/\/)/i.test(rawPhoto) ? esc(rawPhoto) : "";
  const contact = contactLine(data);

  if (data.template === "profesional-biru") {
    const photo = photoSrc
      ? `<img class="cv-photo" src="${photoSrc}" alt="Foto ${name}" />`
      : "";
    const sideContacts = contactLines(data);
    const side = `<aside class="cv-side">
      ${photo}
      <h1>${name}</h1>${role}
      ${sideContacts.length ? `<h3 class="side-title">Kontak</h3>${sideContacts.map((c) => `<p class="side-text">${c}</p>`).join("")}` : ""}
      ${listBlock("Keahlian", data.skills)}
      ${listBlock("Bahasa", data.languages)}
      ${listBlock("Sertifikasi", data.certifications)}
    </aside>`;
    const main = `<div class="cv-main">${[
      section("Ringkasan Profil", data.summary.trim() ? `<p class="desc">${esc(data.summary)}</p>` : ""),
      section("Pengalaman", experienceHtml(data.experiences)),
      section("Pendidikan", educationHtml(data.educations)),
      section("Proyek / Portofolio", projectHtml(data.projects)),
    ].join("")}</div>`;
    return `<article class="cv-doc t-${data.template}">${side}${main}</article>`;
  }

  const head = `<header class="cv-head"><h1>${name}</h1>${role}${contact ? `<p class="contact">${contact}</p>` : ""}</header>`;
  const bodyHtml = mainSections(data);
  if (data.template === "editorial") {
    return `<article class="cv-doc t-${data.template}">${head}<div class="cv-body">${bodyHtml}</div></article>`;
  }
  return `<article class="cv-doc t-${data.template}">${head}${bodyHtml}</article>`;
}

export const CV_DOC_CSS = `
.cv-doc{font-family:Arial,Helvetica,sans-serif;color:#172B4D;background:#fff;line-height:1.55;font-size:12.5px;padding:28px 30px;max-width:820px;min-width:620px;margin:0 auto;box-sizing:border-box}
.cv-doc *{box-sizing:border-box}
.cv-doc h1,.cv-doc h2,.cv-doc h3,.cv-doc h4,.cv-doc p{margin:0}
.cv-doc h1{font-size:24px;line-height:1.15;color:#102D5C}
.cv-doc .role{font-size:13px;font-weight:600;color:#1255A0;margin-top:3px}
.cv-doc .contact{font-size:10.5px;color:#64748B;margin-top:8px;word-break:break-word}
.cv-doc h3.sec{font-size:11px;text-transform:uppercase;letter-spacing:.09em;color:#1255A0;border-bottom:1px solid #E5EAF1;padding-bottom:4px;margin:18px 0 8px}
.cv-doc .item{margin-bottom:10px}
.cv-doc .item:last-child{margin-bottom:0}
.cv-doc .item-head{display:flex;justify-content:space-between;gap:12px;align-items:baseline}
.cv-doc .item-head strong{font-size:12.5px;color:#102D5C}
.cv-doc .period{font-size:10.5px;color:#64748B;white-space:nowrap}
.cv-doc .org{font-size:11.5px;font-weight:600;color:#334155;margin-top:1px}
.cv-doc .desc{font-size:11.5px;color:#475569;margin-top:3px;white-space:pre-line}
.cv-doc .link{font-size:10.5px;color:#1255A0;word-break:break-all;margin-top:2px}
.cv-doc .chips{font-size:11.5px;color:#334155;white-space:pre-line}
.cv-doc .cv-head{border-bottom:2px solid #1255A0;padding-bottom:12px}
.cv-doc.t-klasik{font-family:Georgia,'Times New Roman',serif}
.cv-doc.t-klasik .cv-head{text-align:center;border-bottom:1px solid #94A3B8;padding-bottom:12px}
.cv-doc.t-klasik h1{letter-spacing:.04em}
.cv-doc.t-klasik h3.sec{text-align:center;color:#1E293B;border-bottom:1px solid #CBD5E1}
.cv-doc.t-klasik .item-head strong{color:#0F172A}
.cv-doc.t-kompak{font-size:11.5px;line-height:1.45;padding:24px 26px}
.cv-doc.t-kompak h1{font-size:21px}
.cv-doc.t-kompak .cv-head{padding-bottom:9px}
.cv-doc.t-kompak h3.sec{margin:12px 0 6px;border-bottom:2px solid #1255A0;color:#102D5C}
.cv-doc.t-kompak .item{margin-bottom:7px}
.cv-doc.t-kompak .desc,.cv-doc.t-kompak .chips{font-size:11px}
.cv-doc.t-editorial{padding:0}
.cv-doc.t-editorial .cv-head{background:#1255A0;padding:26px 30px;border:none}
.cv-doc.t-editorial .cv-head h1{color:#fff}
.cv-doc.t-editorial .cv-head .role{color:#DBEAFE}
.cv-doc.t-editorial .cv-head .contact{color:#DBEAFE}
.cv-doc.t-editorial .cv-body{padding:20px 30px 30px}
.cv-doc.t-editorial h3.sec{border-bottom:1px solid #CBD5E1;color:#0F3D73}
.cv-doc.t-biru{display:grid;grid-template-columns:200px 1fr;padding:0;gap:0}
.cv-doc.t-biru .cv-side{background:#0F3D73;color:#E2E8F0;padding:26px 18px}
.cv-doc.t-biru .cv-side h1{color:#fff;font-size:20px}
.cv-doc.t-biru .cv-side .role{color:#BFDBFE;font-size:11.5px}
.cv-doc.t-biru .cv-photo{width:104px;height:104px;border-radius:50%;object-fit:cover;display:block;margin:0 auto 12px;border:3px solid rgba(255,255,255,.35)}
.cv-doc.t-biru .cv-side h3.side-title{font-size:10px;text-transform:uppercase;letter-spacing:.1em;color:#93C5FD;margin:18px 0 6px;padding-bottom:4px;border-bottom:1px solid rgba(255,255,255,.18)}
.cv-doc.t-biru .cv-side .side-text{font-size:10.5px;line-height:1.5;color:#E2E8F0;white-space:pre-line;word-break:break-word}
.cv-doc.t-biru .cv-main{padding:26px 26px 30px}
@page{size:A4;margin:12mm}
@media print{
  html,body{margin:0;padding:0;background:#fff}
  .cv-doc{min-width:0;width:100%;max-width:none;padding:0;box-shadow:none}
  .cv-doc.t-biru .cv-side{-webkit-print-color-adjust:exact;print-color-adjust:exact}
  .cv-doc.t-editorial .cv-head{-webkit-print-color-adjust:exact;print-color-adjust:exact;padding:20px 22px}
  .cv-doc.t-editorial .cv-body{padding:18px 0 0}
}
`;

export function buildPrintDocument(data: CvData): string {
  return `<!doctype html><html lang="id"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>CV ${esc(data.fullName)}</title><style>${CV_DOC_CSS}</style></head><body>${buildCvBodyHtml(data)}<script>window.addEventListener("load",function(){setTimeout(function(){window.print()},250)})</script></body></html>`;
}
