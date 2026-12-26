"use client";

import { useEffect, useMemo, useState } from "react";
import { GraduationCap, Lightbulb, MessageSquareText, RotateCcw } from "lucide-react";
import { useToast } from "@/components/ui/toast";
import { downloadDocx, downloadPdf, slugForFile, type DocBlock } from "./export";
import {
  DownloadButtons,
  Field,
  LocalSaveNote,
  PanelHeader,
  SelectField,
  ToolEmptyState,
  readStorage,
  writeStorage,
} from "./shared";

type Category = "opening" | "experience" | "technical" | "hr" | "closing";
type Focus = "all" | "behavioral" | "technical" | "hr";
type Experience = "fresh" | "experienced";

type Question = { id: string; category: Category; text: string; tip: string };
type Config = { role: string; experience: Experience; focus: Focus };

const STORAGE_KEY = "lsh-interview-prep-v2";

const categoryMeta: Record<Category, { label: string; badge: string; tip: string }> = {
  opening: {
    label: "Pembuka",
    badge: "bg-brand-soft text-brand-primary",
    tip: "Jawab 60-90 detik: nama dan latar belakang singkat, pengalaman paling relevan, lalu alasan tertarik pada posisi. Tutup dengan kaitan ke kebutuhan perusahaan.",
  },
  experience: {
    label: "Kompetensi dan perilaku (STAR)",
    badge: "bg-[#FEF3C7] text-[#8A5A00]",
    tip: "Gunakan STAR: Situasi (konteks singkat), Tugas (tanggung jawab Anda), Aksi (langkah nyata yang Anda lakukan), Hasil (dampak, sebutkan angka bila ada).",
  },
  technical: {
    label: "Teknis dan posisi",
    badge: "bg-[#E7F7F0] text-success",
    tip: "Jawab dengan contoh nyata: alat yang dipakai, langkah kerja, cara memeriksa kualitas, dan hasilnya. Jujur bila belum menguasai sesuatu, lalu jelaskan cara Anda mempelajarinya.",
  },
  hr: {
    label: "HR dan negosiasi",
    badge: "bg-[#FDECEE] text-danger",
    tip: "Jawab singkat, positif, dan jujur. Untuk ekspektasi gaji, sebut rentang hasil riset Anda dan tunjukkan kesediaan berdiskusi.",
  },
  closing: {
    label: "Penutup",
    badge: "bg-slate-100 text-slate-700",
    tip: "Tegaskan kembali kesesuaian Anda dengan posisi. Siapkan 2-3 pertanyaan bermutu tentang tim, target kerja, atau proses seleksi.",
  },
};

const focusOptions: Array<{ value: Focus; label: string }> = [
  { value: "all", label: "Semua kategori (paling lengkap)" },
  { value: "behavioral", label: "Kompetensi dan perilaku (STAR)" },
  { value: "technical", label: "Teknis dan posisi" },
  { value: "hr", label: "HR dan negosiasi" },
];

const experienceOptions: Array<{ value: Experience; label: string }> = [
  { value: "fresh", label: "Fresh graduate / belum berpengalaman" },
  { value: "experienced", label: "Sudah memiliki pengalaman kerja" },
];

const starSteps = [
  { letter: "S", title: "Situasi", text: "Jelaskan konteks singkat: di mana, kapan, dan apa masalahnya." },
  { letter: "T", title: "Tugas", text: "Sebutkan peran dan tanggung jawab Anda dalam situasi itu." },
  { letter: "A", title: "Aksi", text: "Ceritakan langkah nyata yang Anda ambil, bukan yang dilakukan tim." },
  { letter: "R", title: "Hasil", text: "Tutup dengan dampak terukur: angka, waktu, atau perubahan yang terjadi." },
];

function buildQuestions(config: Config): Question[] {
  const role = config.role.trim() || "posisi yang Anda lamar";
  const make = (category: Category, items: Array<{ id: string; text: string }>): Question[] =>
    items.map((item) => ({
      id: item.id,
      category,
      text: item.text.replace(/\{role\}/g, role),
      tip: categoryMeta[category].tip,
    }));

  const lists: Record<Category, Question[]> = {
    opening: make("opening", [
      { id: "opening-1", text: "Ceritakan tentang diri Anda dan alasan Anda tertarik melamar posisi {role}." },
      { id: "opening-2", text: "Apa yang Anda ketahui tentang posisi {role} dan tanggung jawab utamanya?" },
    ]),
    experience: make("experience", [
      {
        id: "exp-1",
        text: "Pengalaman, magang, atau proyek apa yang paling relevan untuk posisi {role}? Jelaskan peran dan hasilnya.",
      },
      {
        id: "exp-2",
        text: "Ceritakan saat Anda harus menyelesaikan banyak tugas dengan tenggat bersamaan. Bagaimana Anda mengatur prioritas?",
      },
      {
        id: "exp-3",
        text: "Ceritakan situasi ketika Anda menghadapi masalah atau kegagalan dalam pekerjaan atau tugas. Apa yang Anda lakukan setelahnya?",
      },
      {
        id: "exp-4",
        text: "Ceritakan saat Anda menerima kritik atau masukan yang sulit. Bagaimana Anda merespons dan menindaklanjutinya?",
      },
      {
        id: "exp-5",
        text:
          config.experience === "fresh"
            ? "Bagaimana kegiatan kampus, organisasi, atau proyek pribadi membentuk kesiapan kerja Anda?"
            : "Ceritakan masalah kerja yang pernah Anda selesaikan dengan baik. Bagaimana proses dan dampaknya?",
      },
      {
        id: "exp-6",
        text: "Ceritakan pencapaian yang paling Anda banggakan. Bagaimana Anda mengukur keberhasilannya?",
      },
    ]),
    technical: make("technical", [
      {
        id: "tech-1",
        text: "Pengetahuan atau keterampilan teknis apa yang paling Anda kuasai untuk posisi {role}? Beri contoh penerapannya.",
      },
      {
        id: "tech-2",
        text: "Bagaimana Anda memastikan kualitas pekerjaan Anda tetap terjaga saat tenggat mendesak?",
      },
      {
        id: "tech-3",
        text: "Bagaimana cara Anda mempelajari alat, prosedur, atau aturan baru yang belum pernah Anda gunakan sebelumnya?",
      },
      {
        id: "tech-4",
        text: "Jika Anda diberi target yang menantang sebagai {role}, bagaimana Anda memecah target itu menjadi langkah kerja yang terukur?",
      },
      {
        id: "tech-5",
        text: "Bagaimana Anda menangani pekerjaan yang datanya belum lengkap tetapi harus segera ditindaklanjuti?",
      },
    ]),
    hr: make("hr", [
      {
        id: "hr-1",
        text: "Apa kelebihan dan kekurangan Anda? Bagaimana Anda mengelola kelemahan tersebut?",
      },
      {
        id: "hr-2",
        text: "Berapa ekspektasi gaji Anda untuk posisi {role}? Jelaskan dasar angkanya.",
      },
      {
        id: "hr-3",
        text: "Di mana Anda melihat diri Anda dalam 3-5 tahun ke depan?",
      },
      {
        id: "hr-4",
        text: "Kapan Anda dapat mulai bekerja, dan apakah Anda bersedia ditempatkan di lokasi lain?",
      },
      {
        id: "hr-5",
        text:
          config.experience === "fresh"
            ? "Apa alasan Anda memilih bidang {role}?"
            : "Mengapa Anda tertarik pindah atau melamar posisi {role} saat ini?",
      },
      {
        id: "hr-6",
        text: "Bagaimana Anda menggambarkan lingkungan kerja yang membuat Anda produktif?",
      },
    ]),
    closing: make("closing", [
      {
        id: "closing-1",
        text: "Apa yang membuat Anda yakin bahwa Anda cocok untuk posisi {role}?",
      },
      {
        id: "closing-2",
        text: "Apakah ada hal lain yang ingin Anda sampaikan yang belum ditanyakan?",
      },
      {
        id: "closing-3",
        text: "Apakah Anda memiliki pertanyaan untuk kami tentang posisi, tim, atau proses seleksi?",
      },
    ]),
  };

  if (config.focus === "behavioral") {
    return [...lists.opening, ...lists.experience, ...lists.closing.slice(0, 1)];
  }
  if (config.focus === "technical") {
    return [...lists.opening, ...lists.technical, ...lists.closing.slice(0, 1)];
  }
  if (config.focus === "hr") {
    return [...lists.opening.slice(0, 1), ...lists.hr, ...lists.closing.slice(0, 2)];
  }
  return [...lists.opening, ...lists.experience, ...lists.technical, ...lists.hr, ...lists.closing];
}

function countWords(value: string) {
  return value.trim() ? value.trim().split(/\s+/).length : 0;
}

export function InterviewTool() {
  const [role, setRole] = useState("");
  const [experience, setExperience] = useState<Experience>("fresh");
  const [focus, setFocus] = useState<Focus>("all");
  const [applied, setApplied] = useState<Config | null>(null);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [ready, setReady] = useState(false);
  const { toast } = useToast();

  useEffect(() => {
    const saved = readStorage<{
      role?: string;
      experience?: string;
      focus?: string;
      applied?: Partial<Config> | null;
      answers?: Record<string, string>;
    } | null>(STORAGE_KEY, null);
    if (saved && typeof saved === "object") {
      if (typeof saved.role === "string") setRole(saved.role);
      if (saved.experience === "fresh" || saved.experience === "experienced") setExperience(saved.experience);
      if (saved.focus === "all" || saved.focus === "behavioral" || saved.focus === "technical" || saved.focus === "hr") setFocus(saved.focus);
      if (saved.applied && typeof saved.applied === "object" && typeof saved.applied.role === "string") {
        setApplied({
          role: saved.applied.role,
          experience: saved.applied.experience === "experienced" ? "experienced" : "fresh",
          focus:
            saved.applied.focus === "behavioral" || saved.applied.focus === "technical" || saved.applied.focus === "hr"
              ? saved.applied.focus
              : "all",
        });
      }
      if (saved.answers && typeof saved.answers === "object") {
        const clean: Record<string, string> = {};
        for (const [key, value] of Object.entries(saved.answers)) {
          if (typeof value === "string") clean[key] = value;
        }
        setAnswers(clean);
      }
    }
    setReady(true);
  }, []);

  useEffect(() => {
    if (!ready) return;
    writeStorage(STORAGE_KEY, { role, experience, focus, applied, answers });
  }, [role, experience, focus, applied, answers, ready]);

  const questions = useMemo(() => (applied ? buildQuestions(applied) : []), [applied]);
  const answeredCount = questions.filter((question) => (answers[question.id] ?? "").trim().length > 0).length;
  const progress = questions.length > 0 ? Math.round((answeredCount / questions.length) * 100) : 0;
  const grouped = useMemo(() => {
    const order: Category[] = ["opening", "experience", "technical", "hr", "closing"];
    return order
      .map((category) => ({ category, items: questions.filter((question) => question.category === category) }))
      .filter((group) => group.items.length > 0);
  }, [questions]);

  function generate() {
    if (!role.trim()) {
      toast("Isi posisi yang dilamar terlebih dahulu.", "error");
      return;
    }
    setApplied({ role: role.trim(), experience, focus });
    toast("Pertanyaan latihan berhasil dibuat. Isi jawaban Anda untuk melatih alur STAR.", "success");
  }

  function resetAnswers() {
    const currentIds = new Set(questions.map((question) => question.id));
    setAnswers((previous) => {
      const next: Record<string, string> = {};
      for (const [key, value] of Object.entries(previous)) {
        if (!currentIds.has(key)) next[key] = value;
      }
      return next;
    });
    toast("Jawaban latihan untuk daftar pertanyaan ini dikosongkan.", "info");
  }

  function buildBlocks(): DocBlock[] {
    if (!applied) return [];
    const blocks: DocBlock[] = [
      { type: "title", text: "Lembar Latihan Interview" },
      {
        type: "subtitle",
        text: `Posisi: ${applied.role} | Tahap: ${
          applied.experience === "fresh" ? "Fresh graduate" : "Berpengalaman"
        } | Cakupan: ${focusOptions.find((option) => option.value === applied.focus)?.label ?? "Semua kategori"}`,
      },
      {
        type: "bullets",
        items: [
          `Jumlah pertanyaan: ${questions.length}`,
          `Sudah diisi: ${answeredCount} dari ${questions.length}`,
          "Gunakan metode STAR: Situasi, Tugas, Aksi, Hasil.",
        ],
      },
      { type: "heading", text: "Panduan metode STAR" },
      {
        type: "bullets",
        items: starSteps.map((step) => `${step.title}: ${step.text}`),
      },
    ];
    let number = 0;
    for (const group of grouped) {
      blocks.push(
        { type: "heading", text: categoryMeta[group.category].label },
        { type: "paragraph", text: `Panduan: ${categoryMeta[group.category].tip}` },
      );
      for (const question of group.items) {
        number += 1;
        blocks.push(
          { type: "paragraph", text: `${number}. ${question.text}` },
          { type: "paragraph", text: `Jawaban: ${(answers[question.id] ?? "").trim() || "(belum diisi)"}` },
        );
      }
    }
    blocks.push(
      { type: "divider" },
      {
        type: "paragraph",
        text: "Latih jawaban Anda dengan suara lantang, catat waktu, lalu minta masukan dari orang lain. Datang lebih awal saat wawancara dan siapkan pertanyaan untuk pewawancara.",
      },
    );
    return blocks;
  }

  async function handleDownload(format: "pdf" | "docx") {
    if (!applied) {
      toast("Buat pertanyaan latihan terlebih dahulu.", "error");
      return;
    }
    const filename = `Lembar-Latihan-Interview-${slugForFile(applied.role, "posisi")}`;
    try {
      const blocks = buildBlocks();
      if (format === "pdf") {
        await downloadPdf(`${filename}.pdf`, blocks, { title: "Lembar Latihan Interview" });
        toast("Lembar latihan PDF berhasil diunduh.", "success");
      } else {
        await downloadDocx(`${filename}.docx`, blocks, { title: "Lembar Latihan Interview" });
        toast("Lembar latihan Word berhasil diunduh.", "success");
      }
    } catch {
      toast(`Gagal membuat file ${format === "pdf" ? "PDF" : "Word"}. Silakan coba lagi.`, "error");
    }
  }

  return (
    <div className="grid gap-6 lg:grid-cols-[.8fr_1.2fr]">
      <div className="space-y-4 sm:space-y-6">
        <div className="card-base p-5 sm:p-6">
          <PanelHeader
            icon={GraduationCap}
            title="Latihan wawancara"
            description="Buat pertanyaan sesuai posisi, tulis jawaban Anda, lalu unduh lembar latihan sebagai PDF atau Word."
          />
          <div className="space-y-4">
            <Field label="Posisi yang dilamar" value={role} onChange={setRole} placeholder="Contoh: Customer Service" />
            <SelectField label="Tahap pengalaman" value={experience} onChange={(value) => setExperience(value as Experience)} options={experienceOptions} />
            <SelectField
              label="Cakupan pertanyaan"
              value={focus}
              onChange={(value) => setFocus(value as Focus)}
              options={focusOptions}
              hint="Pilih satu kategori untuk latihan lebih fokus."
            />
          </div>
          <button type="button" onClick={generate} className="btn-primary mt-5 w-full">
            <MessageSquareText className="h-4 w-4" /> Buat pertanyaan latihan
          </button>
          {applied && questions.length > 0 && (
            <button type="button" onClick={resetAnswers} className="btn-outline mt-2.5 w-full">
              <RotateCcw className="h-4 w-4" /> Kosongkan jawaban
            </button>
          )}
        </div>

        <div className="card-base p-5 sm:p-6">
          <h3 className="flex items-center gap-2 font-heading text-base font-bold text-brand-navy">
            <Lightbulb className="h-4 w-4 text-brand-orange" /> Metode STAR
          </h3>
          <p className="mt-2 text-sm leading-relaxed text-ink-secondary">
            Kerangka jawaban untuk pertanyaan pengalaman. Urutannya tidak harus kaku, tetapi keempat bagian sebaiknya ada.
          </p>
          <ol className="mt-4 space-y-3">
            {starSteps.map((step) => (
              <li key={step.letter} className="flex gap-3">
                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-brand-primary text-xs font-bold text-white">
                  {step.letter}
                </span>
                <div>
                  <p className="text-sm font-semibold text-brand-navy">{step.title}</p>
                  <p className="mt-0.5 text-xs leading-relaxed text-ink-secondary">{step.text}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
        <LocalSaveNote text="Pertanyaan dan jawaban latihan tersimpan di browser ini. Tidak dikirim ke server." />
      </div>

      <div className="card-base p-5 sm:p-6">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h3 className="font-heading text-lg font-bold text-brand-navy">Pertanyaan latihan</h3>
            {applied && (
              <p className="mt-1 text-xs text-ink-secondary">
                {applied.role} · {answeredCount} dari {questions.length} pertanyaan sudah diisi jawabannya
              </p>
            )}
          </div>
          {applied && questions.length > 0 && <DownloadButtons onPdf={() => handleDownload("pdf")} onWord={() => handleDownload("docx")} />}
        </div>

        {applied && questions.length > 0 && (
          <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-surface-soft">
            <div className="h-full rounded-full bg-brand-primary transition-all" style={{ width: `${progress}%` }} />
          </div>
        )}

        {!applied ? (
          <ToolEmptyState icon={GraduationCap} text="Isi posisi dan tahap pengalaman di samping, lalu tekan Buat pertanyaan latihan untuk mulai." />
        ) : (
          <div className="mt-5 space-y-6">
            {grouped.map((group) => (
              <div key={group.category}>
                <div className="mb-3 flex flex-wrap items-center gap-2">
                  <span className={`rounded-full px-2.5 py-1 text-xs font-bold ${categoryMeta[group.category].badge}`}>
                    {categoryMeta[group.category].label}
                  </span>
                  <span className="text-xs text-ink-muted">{group.items.length} pertanyaan</span>
                </div>
                <ol className="space-y-3">
                  {group.items.map((question) => {
                    const globalNumber = questions.findIndex((item) => item.id === question.id) + 1;
                    const answer = answers[question.id] ?? "";
                    const answerWords = countWords(answer);
                    return (
                      <li key={question.id} className="rounded-xl border border-line p-4">
                        <div className="flex gap-3">
                          <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-brand-soft text-xs font-bold text-brand-primary">
                            {globalNumber}
                          </span>
                          <p className="text-sm font-medium leading-relaxed text-ink">{question.text}</p>
                        </div>
                        <div className="mt-3 pl-9">
                          <label className="sr-only" htmlFor={`answer-${question.id}`}>
                            Jawaban pertanyaan {globalNumber}
                          </label>
                          <textarea
                            id={`answer-${question.id}`}
                            value={answer}
                            onChange={(event) => setAnswers((previous) => ({ ...previous, [question.id]: event.target.value }))}
                            className="input-base min-h-20 resize-y text-sm leading-relaxed"
                            placeholder="Tulis jawaban atau poin STAR Anda di sini..."
                          />
                          <div className="mt-1.5 flex flex-wrap items-center justify-between gap-2">
                            <span className="text-xs text-ink-muted">
                              {answerWords > 0 ? `${answerWords} kata` : "Belum diisi"}
                              {answerWords > 0 && answerWords < 25 ? " · tambahkan detail Situasi-Tugas-Aksi-Hasil" : ""}
                            </span>
                            <details className="text-xs text-brand-primary">
                              <summary className="cursor-pointer list-none font-semibold hover:underline">Panduan menjawab</summary>
                              <p className="mt-2 max-w-md rounded-lg bg-surface-soft p-3 text-xs leading-relaxed text-ink-secondary">{question.tip}</p>
                            </details>
                          </div>
                        </div>
                      </li>
                    );
                  })}
                </ol>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
