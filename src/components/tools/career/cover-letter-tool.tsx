"use client";

import { FormEvent, useEffect, useState } from "react";
import { CheckCircle2, Lightbulb, MessageSquareText, RotateCcw, Sparkles } from "lucide-react";
import { useToast } from "@/components/ui/toast";
import { downloadDocx, downloadPdf, slugForFile, type DocBlock } from "./export";
import {
  CheckRow,
  CopyButton,
  DownloadButtons,
  Field,
  LocalSaveNote,
  PanelHeader,
  SelectField,
  ToolEmptyState,
  readStorage,
  todayIso,
  writeStorage,
} from "./shared";

type Tone = "formal" | "concise" | "english";

type LetterData = {
  fullName: string;
  email: string;
  phone: string;
  city: string;
  address: string;
  link: string;
  role: string;
  company: string;
  companyAddress: string;
  recipient: string;
  source: string;
  date: string;
  signCity: string;
  strengths: string;
  skills: string;
  achievement: string;
  education: string;
  motivation: string;
  availability: string;
  attachments: string[];
  tone: Tone;
};

const EMPTY: LetterData = {
  fullName: "",
  email: "",
  phone: "",
  city: "",
  address: "",
  link: "",
  role: "",
  company: "",
  companyAddress: "",
  recipient: "",
  source: "",
  date: "",
  signCity: "",
  strengths: "",
  skills: "",
  achievement: "",
  education: "",
  motivation: "",
  availability: "immediate",
  attachments: ["cv"],
  tone: "formal",
};

const STORAGE_KEY = "lsh-cover-letter-v2";

const toneOptions: Array<{ value: Tone; title: string; description: string }> = [
  { value: "formal", title: "Formal lengkap", description: "Kop pengirim, alamat perusahaan, dan paragraf lengkap. Cocok untuk email resmi atau surat tercetak." },
  { value: "concise", title: "Ringkas / ATS", description: "Tanpa alamat panjang. Cocok untuk portal lowongan dan sistem ATS." },
  { value: "english", title: "English professional", description: "Format dan bahasa Inggris untuk perusahaan multinasional." },
];

const attachmentOptions: Array<{ id: string; idLabel: string; enLabel: string }> = [
  { id: "cv", idLabel: "Curriculum Vitae (CV)", enLabel: "Curriculum Vitae" },
  { id: "ijazah", idLabel: "fotokopi ijazah dan transkrip nilai", enLabel: "academic transcript" },
  { id: "sertifikat", idLabel: "sertifikat pelatihan", enLabel: "training certificates" },
  { id: "portofolio", idLabel: "portofolio", enLabel: "portfolio" },
  { id: "ktp", idLabel: "fotokopi KTP", enLabel: "ID card" },
];

const availabilityOptions = [
  { value: "immediate", label: "Segera setelah proses rekrutmen selesai" },
  { value: "two-weeks", label: "Dalam waktu 2 minggu" },
  { value: "one-month", label: "Dalam waktu 1 bulan" },
  { value: "negotiable", label: "Sesuai kesepakatan perusahaan" },
];

const availabilityId: Record<string, string> = {
  immediate: "Saya dapat mulai bekerja segera setelah proses rekrutmen selesai.",
  "two-weeks": "Saya dapat mulai bekerja dalam waktu 2 minggu setelah diterima.",
  "one-month": "Saya dapat mulai bekerja dalam waktu 1 bulan setelah diterima.",
  negotiable: "Waktu mulai kerja saya dapat disesuaikan dengan kebutuhan perusahaan.",
};

const availabilityEn: Record<string, string> = {
  immediate: "I am available to start immediately after the recruitment process is completed.",
  "two-weeks": "I am available to start within two weeks after acceptance.",
  "one-month": "I am available to start within one month after acceptance.",
  negotiable: "My starting date can be adjusted to the company's needs.",
};

function oneLine(value: string) {
  return value.trim().replace(/\s*\n+\s*/g, ", ").replace(/[.\s;]+$/, "");
}

function joinList(items: string[], conjunction: string) {
  if (items.length === 0) return "";
  if (items.length === 1) return items[0];
  return `${items.slice(0, -1).join(", ")} ${conjunction} ${items[items.length - 1]}`;
}

function formatLetterDate(iso: string, tone: Tone) {
  const date = iso ? new Date(`${iso}T00:00:00`) : new Date();
  if (Number.isNaN(date.getTime())) return iso;
  return date.toLocaleDateString(tone === "english" ? "en-GB" : "id-ID", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

function buildLetter(data: LetterData) {
  const name = data.fullName.trim();
  const role = oneLine(data.role);
  const company = oneLine(data.company);
  const recipient = oneLine(data.recipient) || "Tim Rekrutmen";
  const place = data.signCity.trim() || data.city.trim();
  const dateText = formatLetterDate(data.date, data.tone);
  const placeAndDate = place ? `${place}, ${dateText}` : dateText;
  const contactLine = [data.email.trim(), data.phone.trim()].filter(Boolean).join(" | ");
  const extraLine = [data.link.trim(), data.address.trim()].filter(Boolean).join(" | ");
  const strengths = oneLine(data.strengths);
  const skills = oneLine(data.skills);
  const achievement = oneLine(data.achievement);
  const education = oneLine(data.education);
  const motivation = oneLine(data.motivation);
  const source = oneLine(data.source);
  const isEnglish = data.tone === "english";

  const selectedAttachments = attachmentOptions.filter((item) => data.attachments.includes(item.id));
  const attachmentList = selectedAttachments.map((item) => (isEnglish ? item.enLabel : item.idLabel));

  if (data.tone === "english") {
    const senderBlock = [name, contactLine, extraLine].filter(Boolean).join("\n");
    const recipientBlock = ["Hiring Manager", company, oneLine(data.companyAddress), recipient && recipient !== "Tim Rekrutmen" ? `Attn.: ${recipient}` : ""]
      .filter(Boolean)
      .join("\n");
    const paragraphs: string[] = [];
    paragraphs.push(
      `I am writing to apply for the ${role} position at ${company}. ${
        motivation ? `I am particularly interested in this role because ${motivation}.` : "I am eager to contribute my skills and grow with your team."
      }`,
    );
    const background = [
      strengths ? `My relevant background includes ${strengths}.` : "I am a fast learner who works carefully and collaboratively.",
      skills ? `I am proficient in ${skills}.` : "",
      achievement ? `Key achievements include ${achievement}.` : "",
      education ? `My educational background: ${education}.` : "",
    ]
      .filter(Boolean)
      .join(" ");
    paragraphs.push(background);
    paragraphs.push(
      `${availabilityEn[data.availability] ?? availabilityEn.immediate} ${
        attachmentList.length
          ? `I have attached ${joinList(attachmentList, "and")} for your consideration.`
          : "I have attached my CV and other relevant supporting documents for your consideration."
      } I would welcome the opportunity to discuss my qualifications further in an interview.`,
    );
    paragraphs.push("Thank you for your time and consideration.");
    return [
      senderBlock,
      "",
      placeAndDate,
      "",
      recipientBlock,
      "",
      `Subject: Application for ${role} Position`,
      "",
      "Dear Hiring Manager,",
      "",
      paragraphs.join("\n\n"),
      "",
      "Sincerely,",
      "",
      "",
      name,
    ].join("\n");
  }

  const formalHeader = [name, contactLine, extraLine].filter(Boolean).join("\n");
  const recipientBlock = [
    recipient,
    company,
    oneLine(data.companyAddress),
  ]
    .filter(Boolean)
    .join("\n");
  const attachmentSentence = attachmentList.length
    ? `Sebagai bahan pertimbangan, saya melampirkan ${joinList(attachmentList, "dan")}.`
    : "Sebagai bahan pertimbangan, saya melampirkan CV dan dokumen pendukung yang relevan.";

  if (data.tone === "concise") {
    const body = [
      `Saya, ${name}, mengajukan lamaran untuk posisi ${role} di ${company}. ${
        strengths ? `Bekal saya antara lain ${strengths}.` : "Saya memiliki semangat belajar dan komitmen kerja yang kuat."
      }${skills ? ` Saya menguasai ${skills}.` : ""}${achievement ? ` Pencapaian yang relevan: ${achievement}.` : ""}${
        motivation ? ` Saya tertarik pada posisi ini karena ${motivation}.` : ""
      }`,
      `${availabilityId[data.availability] ?? availabilityId.immediate} ${
        attachmentList.length ? `Saya melampirkan ${joinList(attachmentList, "dan")}.` : "Saya melampirkan CV dan dokumen pendukung."
      } Saya siap mengikuti tahap seleksi berikutnya. Terima kasih atas perhatiannya.`,
    ].join("\n\n");
    return [
      [name, contactLine].filter(Boolean).join("\n"),
      "",
      placeAndDate,
      "",
      recipientBlock,
      "",
      `Hal: Lamaran Pekerjaan sebagai ${role}`,
      "",
      "Dengan hormat,",
      "",
      body,
      "",
      "Hormat saya,",
      "",
      name,
    ].join("\n");
  }

  const opening = `Saya, ${name}, dengan ini mengajukan lamaran untuk posisi ${role} di ${company}. ${
    source ? `Informasi lowongan ini saya peroleh dari ${source}. ` : ""
  }${
    motivation
      ? `Saya tertarik pada posisi ini karena ${motivation}.`
      : "Saya tertarik pada posisi ini karena ingin berkontribusi dan berkembang bersama tim perusahaan."
  }`;
  const experience = [
    strengths
      ? `Bekal yang saya bawa antara lain ${strengths}.`
      : "Saya memiliki komitmen kuat untuk belajar cepat, bekerja sama dalam tim, dan menyelesaikan tanggung jawab sesuai target.",
    skills ? `Keahlian yang saya kuasai meliputi ${skills}.` : "",
    achievement ? `Pencapaian yang relevan antara lain ${achievement}.` : "",
    education ? `Latar belakang pendidikan saya: ${education}.` : "",
    `Saya terbiasa bekerja secara teliti, komunikatif, dan bertanggung jawab, serta siap memberikan kontribusi terbaik bagi tim ${company}.`,
  ]
    .filter(Boolean)
    .join(" ");
  const closing = `${availabilityId[data.availability] ?? availabilityId.immediate} ${attachmentSentence} Saya berharap dapat diberikan kesempatan untuk menjelaskan kualifikasi saya lebih lanjut dalam tahap wawancara.`;

  return [
    formalHeader,
    "",
    placeAndDate,
    "",
    "Kepada Yth.",
    recipientBlock,
    "",
    `Hal: Lamaran Pekerjaan sebagai ${role}`,
    "",
    "Dengan hormat,",
    "",
    opening,
    "",
    experience,
    "",
    closing,
    "",
    "Demikian surat lamaran ini saya sampaikan. Atas perhatian dan kesempatan yang Bapak/Ibu berikan, saya ucapkan terima kasih.",
    "",
    "Hormat saya,",
    "",
    "",
    name,
  ].join("\n");
}

function FormSection({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <fieldset className="border-t border-line pt-5">
      <legend className="sr-only">{title}</legend>
      <h3 className="mb-4 text-sm font-bold text-brand-navy">{title}</h3>
      {children}
    </fieldset>
  );
}

export function CoverLetterTool() {
  const [data, setData] = useState<LetterData>(EMPTY);
  const [letter, setLetter] = useState("");
  const [ready, setReady] = useState(false);
  const { toast } = useToast();

  useEffect(() => {
    const saved = readStorage<{ data?: Partial<LetterData>; letter?: string } | null>(STORAGE_KEY, null);
    if (saved && typeof saved === "object") {
      const merged = { ...EMPTY, ...(saved.data ?? {}) } as LetterData;
      if (!Array.isArray(merged.attachments)) merged.attachments = ["cv"];
      if (merged.tone !== "formal" && merged.tone !== "concise" && merged.tone !== "english") merged.tone = "formal";
      if (!merged.date) merged.date = todayIso();
      setData(merged);
      if (typeof saved.letter === "string") setLetter(saved.letter);
    } else {
      setData({ ...EMPTY, date: todayIso() });
    }
    setReady(true);
  }, []);

  useEffect(() => {
    if (!ready) return;
    writeStorage(STORAGE_KEY, { data, letter });
  }, [data, letter, ready]);

  function update<K extends keyof LetterData>(key: K, value: LetterData[K]) {
    setData((previous) => ({ ...previous, [key]: value }));
  }

  function toggleAttachment(id: string, checked: boolean) {
    setData((previous) => ({
      ...previous,
      attachments: checked
        ? Array.from(new Set([...previous.attachments, id]))
        : previous.attachments.filter((item) => item !== id),
    }));
  }

  function generate(event: FormEvent) {
    event.preventDefault();
    const missing: string[] = [];
    if (!data.fullName.trim()) missing.push("nama lengkap");
    if (!data.role.trim()) missing.push("posisi yang dilamar");
    if (!data.company.trim()) missing.push("nama perusahaan");
    if (missing.length > 0) {
      toast(`Lengkapi ${missing.join(", ")} terlebih dahulu.`, "error");
      return;
    }
    if (data.email.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(data.email.trim())) {
      toast("Format email belum sesuai. Contoh: nama@email.com", "error");
      return;
    }
    setLetter(buildLetter(data));
    toast("Surat lamaran berhasil dibuat. Periksa lalu unduh dalam format PDF atau Word.", "success");
  }

  function resetForm() {
    setData({ ...EMPTY, date: todayIso() });
    setLetter("");
    writeStorage(STORAGE_KEY, null);
    toast("Formulir dan draf surat dikosongkan.", "info");
  }

  function getBlocks(): DocBlock[] {
    return [{ type: "paragraph", text: letter.trim() }];
  }

  async function handleDownload(format: "pdf" | "docx") {
    if (!letter.trim()) {
      toast("Buat surat lamaran terlebih dahulu sebelum mengunduh.", "error");
      return;
    }
    const baseName = `Surat-Lamaran-${slugForFile(data.role, "posisi")}-${slugForFile(data.company, "perusahaan")}`;
    try {
      if (format === "pdf") {
        await downloadPdf(`${baseName}.pdf`, getBlocks(), { title: "Surat Lamaran" });
        toast("PDF surat lamaran berhasil diunduh.", "success");
      } else {
        await downloadDocx(`${baseName}.docx`, getBlocks(), { title: "Surat Lamaran" });
        toast("Dokumen Word surat lamaran berhasil diunduh.", "success");
      }
    } catch {
      toast(`Gagal membuat file ${format === "pdf" ? "PDF" : "Word"}. Silakan coba lagi.`, "error");
    }
  }

  const wordCount = letter.trim() ? letter.trim().split(/\s+/).length : 0;

  return (
    <div className="grid gap-4 sm:gap-6 lg:grid-cols-[1.04fr_.96fr]">
      <form onSubmit={generate} className="card-base space-y-5 p-4 sm:p-6">
        <PanelHeader
          icon={MessageSquareText}
          title="Generator surat lamaran"
          description="Isi data Anda, pilih format, lalu buat surat yang siap diunduh sebagai PDF atau Word."
        />

        <FormSection title="1. Data diri">
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Nama lengkap" value={data.fullName} onChange={(value) => update("fullName", value)} placeholder="Contoh: Rani Putri" />
            <Field label="Posisi yang dilamar" value={data.role} onChange={(value) => update("role", value)} placeholder="Contoh: Admin Operasional" />
          </div>
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <Field label="Email" value={data.email} onChange={(value) => update("email", value)} placeholder="Contoh: rani@email.com" type="email" optional />
            <Field label="Nomor telepon" value={data.phone} onChange={(value) => update("phone", value)} placeholder="Contoh: 0812 3456 7890" optional />
            <Field label="Kota domisili" value={data.city} onChange={(value) => update("city", value)} placeholder="Contoh: Padang" optional />
            <Field label="Tautan LinkedIn / portofolio" value={data.link} onChange={(value) => update("link", value)} placeholder="Contoh: linkedin.com/in/nama" optional />
            <Field
              label="Alamat domisili"
              value={data.address}
              onChange={(value) => update("address", value)}
              placeholder="Contoh: Jl. Pemuda No. 10, Padang"
              optional
              className="sm:col-span-2"
            />
          </div>
        </FormSection>

        <FormSection title="2. Tujuan lamaran">
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Nama perusahaan" value={data.company} onChange={(value) => update("company", value)} placeholder="Contoh: PT Contoh Nusantara" />
            <Field
              label="Penerima surat"
              value={data.recipient}
              onChange={(value) => update("recipient", value)}
              placeholder="Contoh: Bapak Andi (HRD)"
              hint="Jika kosong, surat ditujukan kepada Tim Rekrutmen."
              optional
            />
            <Field
              label="Alamat perusahaan"
              value={data.companyAddress}
              onChange={(value) => update("companyAddress", value)}
              placeholder="Contoh: Jl. Sudirman No. 5, Padang"
              optional
              className="sm:col-span-2"
            />
            <Field
              label="Sumber informasi lowongan"
              value={data.source}
              onChange={(value) => update("source", value)}
              placeholder="Contoh: LokerSumbarHub / LinkedIn / info dari alumni"
              optional
            />
            <div className="grid grid-cols-2 gap-4">
              <Field label="Tanggal surat" value={data.date} onChange={(value) => update("date", value)} type="date" />
              <Field
                label="Kota penandatanganan"
                value={data.signCity}
                onChange={(value) => update("signCity", value)}
                placeholder="Contoh: Padang"
                optional
              />
            </div>
          </div>
        </FormSection>

        <FormSection title="3. Isi surat">
          <div className="space-y-4">
            <Field
              label="Kekuatan atau pengalaman relevan"
              value={data.strengths}
              onChange={(value) => update("strengths", value)}
              placeholder="Contoh: pengalaman magang administrasi 6 bulan, mengelola arsip, dan pelayanan pelanggan"
              multiline
              optional
              hint="Tulis pengalaman yang paling dekat dengan posisi yang dilamar."
            />
            <div className="grid gap-4 sm:grid-cols-2">
              <Field
                label="Keahlian utama"
                value={data.skills}
                onChange={(value) => update("skills", value)}
                placeholder="Contoh: Microsoft Excel, Microsoft Word, pengoperasian mesin kantor"
                optional
              />
              <Field
                label="Pendidikan terakhir"
                value={data.education}
                onChange={(value) => update("education", value)}
                placeholder="Contoh: S1 Manajemen, Universitas Andalas"
                optional
              />
              <Field
                label="Pencapaian terukur"
                value={data.achievement}
                onChange={(value) => update("achievement", value)}
                placeholder="Contoh: menekan waktu rekap laporan dari 3 jam menjadi 1 jam"
                optional
              />
              <SelectField
                label="Ketersediaan mulai kerja"
                value={data.availability}
                onChange={(value) => update("availability", value)}
                options={availabilityOptions}
              />
            </div>
            <Field
              label="Alasan tertarik pada posisi/perusahaan"
              value={data.motivation}
              onChange={(value) => update("motivation", value)}
              placeholder="Contoh: saya ingin mengembangkan kemampuan administrasi di perusahaan yang bergerak di bidang distribusi"
              multiline
              optional
            />
            <div>
              <p className="label-base">Lampiran yang disebutkan di surat</p>
              <div className="grid gap-2.5 sm:grid-cols-2">
                {attachmentOptions.map((item) => (
                  <CheckRow
                    key={item.id}
                    checked={data.attachments.includes(item.id)}
                    onChange={(checked) => toggleAttachment(item.id, checked)}
                    label={item.idLabel.charAt(0).toUpperCase() + item.idLabel.slice(1)}
                  />
                ))}
              </div>
            </div>
          </div>
        </FormSection>

        <FormSection title="4. Format surat">
          <div role="radiogroup" aria-label="Format surat lamaran" className="grid gap-2.5 sm:grid-cols-3">
            {toneOptions.map((option) => {
              const selected = data.tone === option.value;
              return (
                <button
                  key={option.value}
                  type="button"
                  role="radio"
                  aria-checked={selected}
                  onClick={() => update("tone", option.value)}
                  className={`rounded-xl border p-3 text-left transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-primary ${
                    selected ? "border-brand-primary bg-brand-soft" : "border-line bg-white hover:border-brand-primary/50"
                  }`}
                >
                  <span className="flex items-center gap-2 text-sm font-bold text-brand-navy">
                    {selected && <CheckCircle2 className="h-4 w-4 shrink-0 text-brand-primary" />}
                    {option.title}
                  </span>
                  <span className="mt-1 block text-xs leading-relaxed text-ink-secondary">{option.description}</span>
                </button>
              );
            })}
          </div>
          {data.tone === "english" && (
            <p className="mt-3 rounded-xl bg-surface-soft p-3 text-xs leading-relaxed text-ink-secondary">
              Template Inggris memakai isi yang Anda tulis apa adanya. Gunakan bahasa Inggris pada kolom pengalaman, keahlian, dan pencapaian agar hasilnya konsisten.
            </p>
          )}
        </FormSection>

        <div className="flex flex-col gap-2.5 sm:flex-row">
          <button className="btn-primary flex-1" type="submit">
            <Sparkles className="h-4 w-4" /> Buat surat lamaran
          </button>
          <button className="btn-outline sm:w-auto" type="button" onClick={resetForm}>
            <RotateCcw className="h-4 w-4" /> Kosongkan
          </button>
        </div>
        <LocalSaveNote text="Draf formulir dan surat tersimpan otomatis di browser ini. Tidak dikirim ke server." />
      </form>

      <div className="space-y-4 sm:space-y-6">
        <div className="card-base flex min-h-[320px] flex-col p-4 sm:min-h-[520px] sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 className="font-heading text-lg font-bold text-brand-navy">Hasil surat lamaran</h3>
              {letter.trim() && <p className="mt-0.5 text-xs text-ink-muted">{wordCount} kata · bisa diedit langsung sebelum diunduh</p>}
            </div>
            {letter.trim() && <CopyButton value={letter} />}
          </div>

          {letter.trim() ? (
            <>
              <textarea
                value={letter}
                onChange={(event) => setLetter(event.target.value)}
                className="input-base mt-4 min-h-[280px] flex-1 resize-y font-sans leading-relaxed sm:min-h-[420px]"
                aria-label="Draf surat lamaran"
              />
              <div className="mt-4 space-y-3">
                <DownloadButtons onPdf={() => handleDownload("pdf")} onWord={() => handleDownload("docx")} />
                <p className="text-xs leading-relaxed text-ink-muted">
                  Unduhan memakai teks di kotak atas, termasuk perubahan yang Anda ketik manual. Jika data formulir diubah, klik &ldquo;Buat surat lamaran&rdquo; lagi untuk memperbarui.
                </p>
              </div>
            </>
          ) : (
            <ToolEmptyState icon={MessageSquareText} text="Isi formulir di samping, lalu tekan Buat surat lamaran untuk melihat pratinjau dan tombol unduh PDF/Word." />
          )}
        </div>

        <div className="card-base p-5 sm:p-6">
          <h3 className="flex items-center gap-2 font-heading text-base font-bold text-brand-navy">
            <Lightbulb className="h-4 w-4 text-brand-orange" /> Agar surat lamaran dilirik perekrut
          </h3>
          <ul className="mt-3 space-y-2.5 text-sm leading-relaxed text-ink-secondary">
            {[
              "Sebut posisi, nama perusahaan, dan nama penerima dengan tepat.",
              "Tulis satu atau dua pengalaman yang paling dekat dengan kebutuhan posisi.",
              "Sertakan angka hasil kerja bila ada, misalnya jumlah pelanggan atau persentase peningkatan.",
              "Sebutkan lampiran yang benar-benar Anda kirim, lalu periksa kembali ejaan dan nama perusahaan sebelum mengunduh.",
            ].map((tip) => (
              <li key={tip} className="flex gap-2.5">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-brand-primary" />
                <span>{tip}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}
