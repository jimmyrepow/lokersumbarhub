"use client";

import { FormEvent, useEffect, useMemo, useState } from "react";
import {
  BriefcaseBusiness,
  Calculator,
  CheckCircle2,
  ChevronDown,
  ClipboardCheck,
  Copy,
  FileSearch,
  GraduationCap,
  LayoutGrid,
  Lightbulb,
  MessageSquareText,
  Plus,
  Sparkles,
  Trash2,
  WalletCards,
  X,
} from "lucide-react";
import { useToast } from "@/components/ui/toast";

type ToolId = "letter" | "cv" | "interview" | "salary" | "tracker";
type ApplicationStatus = "Disiapkan" | "Dilamar" | "Wawancara" | "Ditolak" | "Diterima";

type Application = {
  id: string;
  company: string;
  role: string;
  date: string;
  status: ApplicationStatus;
  note: string;
};

const tools: Array<{ id: ToolId; title: string; shortTitle: string; description: string; mobileDescription: string; icon: typeof FileSearch }> = [
  { id: "letter", title: "Surat Lamaran", shortTitle: "Surat", description: "Buat draf surat yang siap disesuaikan.", mobileDescription: "Buat draf cepat.", icon: MessageSquareText },
  { id: "cv", title: "Cek CV", shortTitle: "Cek CV", description: "Periksa kelengkapan dasar CV untuk ATS.", mobileDescription: "Cek poin penting CV.", icon: FileSearch },
  { id: "interview", title: "Latihan Interview", shortTitle: "Interview", description: "Dapatkan pertanyaan sesuai posisi Anda.", mobileDescription: "Latihan tanya jawab.", icon: GraduationCap },
  { id: "salary", title: "Target Gaji", shortTitle: "Gaji", description: "Rencanakan target pendapatan dan kebutuhan bulanan.", mobileDescription: "Hitung target gaji.", icon: Calculator },
  { id: "tracker", title: "Tracker Lamaran", shortTitle: "Tracker", description: "Simpan dan pantau progres lamaran di perangkat ini.", mobileDescription: "Pantau progres lamaran.", icon: ClipboardCheck },
];

const statusStyles: Record<ApplicationStatus, string> = {
  Disiapkan: "bg-slate-100 text-slate-700",
  Dilamar: "bg-brand-soft text-brand-primary",
  Wawancara: "bg-[#FEF3C7] text-[#8A5A00]",
  Ditolak: "bg-[#FDECEE] text-danger",
  Diterima: "bg-[#E7F7F0] text-success",
};

function words(value: string) {
  return value.trim() ? value.trim().split(/\s+/).length : 0;
}

function toRupiah(value: number) {
  return new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR", maximumFractionDigits: 0 }).format(value);
}

export function CareerToolsHub() {
  const [activeTool, setActiveTool] = useState<ToolId>("letter");
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const active = tools.find((t) => t.id === activeTool) ?? tools[0];
  const ActiveIcon = active.icon;

  function selectTool(id: ToolId) {
    setActiveTool(id);
    setMobileNavOpen(false);
  }

  return (
    <div className="lg:pb-0">
      <section className="border-b border-line bg-brand-pale">
        <div className="container-main py-8 sm:py-12 lg:py-16">
          <div className="max-w-3xl">
            <span className="inline-flex items-center gap-2 rounded-full bg-brand-soft px-3 py-1.5 text-xs font-bold text-brand-primary">
              <Sparkles className="h-3.5 w-3.5" /> LokerSumbarHub Tools
            </span>
            <h1 className="mt-4 font-heading text-[1.75rem] font-extrabold leading-tight text-brand-navy sm:text-4xl lg:text-5xl">
              Siapkan langkah karier <span className="sm:hidden">lebih rapi.</span><span className="hidden sm:inline">Anda dengan lebih rapi.</span>
            </h1>
            <p className="mt-3 max-w-2xl text-sm leading-relaxed text-ink-secondary sm:mt-4 sm:text-lg">
              <span className="sm:hidden">Pilih tool, isi data, hasil langsung jadi. Data aman di browser Anda.</span>
              <span className="hidden sm:inline">Tool praktis untuk menyiapkan lamaran, mengecek CV, berlatih wawancara, dan memantau proses pencarian kerja. Data Anda diproses di browser dan tidak dikirim ke server.</span>
            </p>
          </div>

          <div className="mt-6 -mx-4 overflow-x-auto px-4 pb-1 sm:mx-0 sm:mt-8 sm:overflow-visible sm:px-0 sm:pb-0">
            <div className="flex gap-2 sm:grid sm:gap-3 sm:grid-cols-2 lg:grid-cols-5" role="tablist" aria-label="Pilih tool karier">
              {tools.map((tool) => {
                const Icon = tool.icon;
                const selected = activeTool === tool.id;
                return (
                  <button
                    key={tool.id}
                    type="button"
                    role="tab"
                    aria-selected={selected}
                    onClick={() => selectTool(tool.id)}
                    className={`shrink-0 rounded-xl border px-3 py-2.5 text-left transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-primary sm:min-w-0 sm:p-4 ${selected ? "border-brand-primary bg-white shadow-soft" : "border-line bg-white/80 hover:border-brand-primary/50"}`}
                  >
                    <span className="flex items-center gap-2 sm:block">
                      <span className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg sm:h-9 sm:w-9 ${selected ? "bg-brand-primary text-white" : "bg-brand-soft text-brand-primary"}`}>
                        <Icon className="h-4 w-4" />
                      </span>
                      <span className="sm:mt-3 sm:block">
                        <span className="block text-sm font-bold text-brand-navy sm:hidden">{tool.shortTitle}</span>
                        <span className="hidden text-sm font-bold text-brand-navy sm:block">{tool.title}</span>
                      </span>
                    </span>
                    <span className="mt-1 hidden text-xs leading-relaxed text-ink-secondary sm:block">{tool.description}</span>
                  </button>
                );
              })}
            </div>
          </div>
          <p className="mt-3 text-xs text-ink-muted sm:hidden">{active.mobileDescription}</p>
        </div>
      </section>

      <section className="container-main py-6 pb-28 sm:py-10 sm:pb-10 lg:py-14">
        <div className="lg:grid lg:grid-cols-[260px_minmax(0,1fr)] lg:items-start lg:gap-6">
          <aside className="hidden lg:sticky lg:top-24 lg:block">
            <div className="card-base p-3">
              <p className="px-3 pb-2 pt-1 text-[11px] font-bold uppercase tracking-wider text-ink-muted">Menu tool</p>
              <div className="space-y-1" role="tablist" aria-label="Pilih tool karier" aria-orientation="vertical">
                {tools.map((tool) => {
                  const Icon = tool.icon;
                  const selected = activeTool === tool.id;
                  return (
                    <button
                      key={tool.id}
                      type="button"
                      role="tab"
                      aria-selected={selected}
                      onClick={() => selectTool(tool.id)}
                      className={`flex w-full items-start gap-3 rounded-xl px-3 py-3 text-left transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-primary ${selected ? "bg-brand-soft text-brand-primary" : "text-ink-secondary hover:bg-surface-soft hover:text-brand-navy"}`}
                    >
                      <span className={`mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${selected ? "bg-brand-primary text-white" : "bg-white text-brand-primary border border-line"}`}>
                        <Icon className="h-4 w-4" />
                      </span>
                      <span className="min-w-0">
                        <span className={`block text-sm font-semibold ${selected ? "text-brand-navy" : ""}`}>{tool.title}</span>
                        <span className="mt-0.5 block text-xs leading-relaxed text-ink-muted">{tool.description}</span>
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          </aside>

          <div className="min-w-0">
            <div className="mb-4 flex items-center justify-between gap-3 lg:hidden">
              <div className="flex items-center gap-2 text-sm font-semibold text-brand-navy">
                <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-brand-soft text-brand-primary"><ActiveIcon className="h-4 w-4" /></span>
                <span className="truncate">{active.title}</span>
              </div>
              <button type="button" onClick={() => setMobileNavOpen(true)} className="btn-outline shrink-0 px-3 py-2 text-xs">
                <LayoutGrid className="h-3.5 w-3.5" /> Ganti tool
              </button>
            </div>

            {activeTool === "letter" && <CoverLetterTool />}
            {activeTool === "cv" && <CvCheckTool />}
            {activeTool === "interview" && <InterviewTool />}
            {activeTool === "salary" && <SalaryTool />}
            {activeTool === "tracker" && <ApplicationTracker />}
          </div>
        </div>
      </section>
      <div className="h-20 sm:hidden" aria-hidden="true" />

      <div className="fixed inset-x-0 bottom-0 z-40 border-t border-line bg-white/95 px-4 pb-[calc(env(safe-area-inset-bottom)+0.75rem)] pt-2 shadow-[0_-8px_24px_rgba(15,23,42,0.06)] backdrop-blur sm:hidden">
        <div className="mx-auto grid max-w-lg grid-cols-5 gap-1">
          {tools.map((tool) => {
            const Icon = tool.icon;
            const selected = activeTool === tool.id;
            return (
              <button
                key={tool.id}
                type="button"
                onClick={() => selectTool(tool.id)}
                className={`flex min-h-[56px] flex-col items-center justify-center gap-1 rounded-xl px-1 text-[10px] font-semibold transition ${selected ? "bg-brand-soft text-brand-primary" : "text-ink-muted"}`}
                aria-label={tool.title}
                aria-pressed={selected}
              >
                <Icon className="h-4.5 w-4.5" />
                <span className="truncate">{tool.shortTitle}</span>
              </button>
            );
          })}
        </div>
      </div>

      {mobileNavOpen && (
        <div className="fixed inset-0 z-50 sm:hidden" role="dialog" aria-modal="true" aria-label="Pilih tool karier">
          <button type="button" className="absolute inset-0 bg-brand-navy/35" aria-label="Tutup menu tool" onClick={() => setMobileNavOpen(false)} />
          <div className="absolute inset-x-0 bottom-0 rounded-t-2xl border-t border-line bg-white p-4 pb-[calc(env(safe-area-inset-bottom)+1rem)] shadow-lift">
            <div className="mb-3 flex items-center justify-between gap-3">
              <div>
                <p className="text-sm font-bold text-brand-navy">Pilih tool</p>
                <p className="text-xs text-ink-secondary">Pindah tool tanpa scroll panjang.</p>
              </div>
              <button type="button" onClick={() => setMobileNavOpen(false)} className="rounded-lg p-2 text-ink-muted hover:bg-surface-soft" aria-label="Tutup">
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="grid gap-2">
              {tools.map((tool) => {
                const Icon = tool.icon;
                const selected = activeTool === tool.id;
                return (
                  <button
                    key={tool.id}
                    type="button"
                    onClick={() => selectTool(tool.id)}
                    className={`flex items-center gap-3 rounded-xl border px-3 py-3 text-left ${selected ? "border-brand-primary bg-brand-soft" : "border-line bg-white"}`}
                  >
                    <span className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ${selected ? "bg-brand-primary text-white" : "bg-surface-soft text-brand-primary"}`}><Icon className="h-4 w-4" /></span>
                    <span className="min-w-0 flex-1">
                      <span className="block text-sm font-semibold text-brand-navy">{tool.title}</span>
                      <span className="block text-xs text-ink-secondary">{tool.mobileDescription}</span>
                    </span>
                    {selected && <CheckCircle2 className="h-4 w-4 shrink-0 text-brand-primary" />}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function PanelHeader({ icon: Icon, title, description }: { icon: typeof FileSearch; title: string; description: string }) {
  return <div className="mb-6 flex gap-3.5"><span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-brand-soft text-brand-primary"><Icon className="h-5 w-5" /></span><div><h2 className="font-heading text-2xl font-bold text-brand-navy">{title}</h2><p className="mt-1 text-sm leading-relaxed text-ink-secondary">{description}</p></div></div>;
}

function CopyButton({ value }: { value: string }) {
  const { toast } = useToast();
  async function copy() {
    try {
      await navigator.clipboard.writeText(value);
      toast("Teks disalin ke clipboard.", "success");
    } catch {
      toast("Tidak dapat menyalin otomatis. Silakan pilih teks secara manual.", "error");
    }
  }
  return <button type="button" onClick={copy} className="btn-outline px-4 py-2 text-xs"><Copy className="h-3.5 w-3.5" /> Salin</button>;
}

function CoverLetterTool() {
  const [name, setName] = useState("");
  const [role, setRole] = useState("");
  const [company, setCompany] = useState("");
  const [strength, setStrength] = useState("");
  const [letter, setLetter] = useState("");
  const { toast } = useToast();

  function generate(event: FormEvent) {
    event.preventDefault();
    if (!name.trim() || !role.trim() || !company.trim()) {
      toast("Isi nama, posisi, dan nama perusahaan terlebih dahulu.", "error");
      return;
    }
    const keyStrength = strength.trim() || "kemampuan belajar cepat, komunikasi yang baik, dan komitmen untuk bekerja secara bertanggung jawab";
    setLetter(`Yth. Tim Rekrutmen ${company},\n\nDengan hormat,\n\nSaya, ${name}, bermaksud mengajukan lamaran untuk posisi ${role} di ${company}. Saya tertarik pada kesempatan ini karena ingin berkontribusi dalam lingkungan kerja yang profesional sekaligus mengembangkan kemampuan saya.\n\nBekal yang saya bawa antara lain ${keyStrength}. Saya terbiasa bekerja secara teliti, terbuka terhadap masukan, dan berupaya menyelesaikan tanggung jawab sesuai target. Saya yakin kemampuan tersebut dapat mendukung kebutuhan tim ${company}.\n\nSebagai bahan pertimbangan, saya melampirkan CV dan dokumen pendukung yang relevan. Saya sangat berharap mendapat kesempatan untuk menjelaskan kualifikasi saya lebih lanjut dalam tahap wawancara.\n\nTerima kasih atas waktu dan perhatian Bapak/Ibu.\n\nHormat saya,\n${name}`);
  }

  return <div className="grid gap-4 sm:gap-6 lg:grid-cols-2"><div className="card-base p-4 sm:p-6"><PanelHeader icon={MessageSquareText} title="Generator surat lamaran" description="Buat draf yang sopan, lalu pastikan Anda menyesuaikannya dengan kebutuhan perusahaan." /><form onSubmit={generate} className="space-y-4"><Field label="Nama lengkap" value={name} onChange={setName} placeholder="Contoh: Rani Putri" /><Field label="Posisi yang dilamar" value={role} onChange={setRole} placeholder="Contoh: Admin Operasional" /><Field label="Nama perusahaan" value={company} onChange={setCompany} placeholder="Contoh: PT Contoh Nusantara" /><Field label="Kekuatan atau pengalaman relevan" value={strength} onChange={setStrength} placeholder="Contoh: mengelola arsip, Microsoft Excel, pelayanan pelanggan" multiline /><button className="btn-primary w-full" type="submit"><Sparkles className="h-4 w-4" /> Buat draf surat</button></form></div><div className="card-base flex min-h-[320px] flex-col p-4 sm:min-h-[500px] sm:p-6"><div className="flex items-center justify-between gap-3"><h3 className="font-heading text-lg font-bold text-brand-navy">Hasil draf</h3>{letter && <CopyButton value={letter} />}</div>{letter ? <textarea value={letter} onChange={(e) => setLetter(e.target.value)} className="input-base mt-4 min-h-[260px] flex-1 resize-y leading-relaxed sm:min-h-[390px]" aria-label="Draf surat lamaran" /> : <EmptyState icon={MessageSquareText} text="Isi formulir untuk membuat draf surat lamaran." />}</div></div>;
}

function CvCheckTool() {
  const [cv, setCv] = useState("");
  const report = useMemo(() => {
    const normalized = cv.toLowerCase();
    const checks = [
      ["Kontak", /(@|\+?62|08\d{7,})/.test(normalized)], ["Ringkasan profil", /profil|tentang saya|ringkasan/.test(normalized)],
      ["Pengalaman", /pengalaman|magang|internship|organisasi/.test(normalized)], ["Pendidikan", /pendidikan|universitas|sekolah|smk|sma/.test(normalized)],
      ["Keahlian", /keahlian|skill|keterampilan/.test(normalized)], ["Pencapaian", /pencapaian|sertifikat|prestasi|achievement/.test(normalized)],
    ] as const;
    const passed = checks.filter(([, ok]) => ok).length;
    const score = cv.trim() ? Math.min(100, Math.round((passed / checks.length) * 70 + Math.min(words(cv), 400) / 400 * 30)) : 0;
    return { checks, passed, score };
  }, [cv]);

  return <div className="grid gap-6 lg:grid-cols-[1.1fr_.9fr]"><div className="card-base p-5 sm:p-6"><PanelHeader icon={FileSearch} title="Pemeriksa kesiapan CV" description="Tempel isi CV Anda untuk melihat kelengkapan dasar yang mudah dibaca sistem rekrutmen. Ini bukan penilaian resmi ATS." /><label className="label-base" htmlFor="cv-text">Isi CV</label><textarea id="cv-text" value={cv} onChange={(e) => setCv(e.target.value)} className="input-base min-h-[360px] resize-y leading-relaxed" placeholder="Tempel teks CV Anda di sini..." /><p className="mt-2 text-xs text-ink-muted">{words(cv)} kata · Analisis dilakukan hanya di perangkat Anda.</p></div><div className="space-y-4"><div className="card-base p-5 sm:p-6"><p className="text-sm font-semibold text-ink-secondary">Skor kelengkapan dasar</p><div className="mt-3 flex items-end gap-3"><span className="font-heading text-5xl font-extrabold text-brand-primary">{report.score}</span><span className="mb-2 text-sm text-ink-secondary">/ 100</span></div><div className="mt-4 h-2 overflow-hidden rounded-full bg-surface-soft"><div className="h-full rounded-full bg-brand-primary transition-all" style={{ width: `${report.score}%` }} /></div><p className="mt-3 text-sm leading-relaxed text-ink-secondary">{cv ? `${report.passed} dari ${report.checks.length} bagian dasar ditemukan.` : "Mulai dengan menempelkan teks CV Anda."}</p></div><div className="card-base p-5 sm:p-6"><h3 className="font-heading text-lg font-bold text-brand-navy">Daftar periksa</h3><ul className="mt-4 space-y-3">{report.checks.map(([label, ok]) => <li key={label} className="flex items-center gap-3 text-sm"><CheckCircle2 className={`h-5 w-5 shrink-0 ${ok ? "text-success" : "text-ink-muted"}`} /><span className={ok ? "text-ink" : "text-ink-secondary"}>{label}</span><span className={`ml-auto text-xs font-semibold ${ok ? "text-success" : "text-ink-muted"}`}>{ok ? "Ditemukan" : "Periksa"}</span></li>)}</ul></div><div className="rounded-xl border border-warning bg-[#FFF8E9] p-4 text-sm leading-relaxed text-[#8A5A00]"><Lightbulb className="mr-1 inline h-4 w-4" /> Gunakan kata kunci yang relevan dengan posisi, hasil kerja yang terukur, dan format yang rapi.</div></div></div>;
}

function InterviewTool() {
  const [role, setRole] = useState("");
  const [experience, setExperience] = useState("fresh graduate");
  const [questions, setQuestions] = useState<string[]>([]);
  const createQuestions = () => {
    const target = role.trim() || "posisi yang Anda lamar";
    setQuestions([
      `Ceritakan tentang diri Anda dan alasan Anda tertarik pada ${target}.`,
      `Pengalaman atau proyek apa yang paling relevan untuk ${target}? Jelaskan peran dan hasilnya.`,
      `Bagaimana Anda mengatur prioritas saat beberapa tugas ${target} harus selesai bersamaan?`,
      `Ceritakan situasi ketika Anda menerima masukan. Apa tindakan yang Anda ambil setelahnya?`,
      `Menurut Anda, kontribusi apa yang dapat Anda berikan dalam 90 hari pertama sebagai ${target}?`,
      experience === "fresh graduate" ? "Bagaimana kegiatan kampus, organisasi, atau proyek pribadi membentuk kesiapan kerja Anda?" : "Ceritakan masalah kerja yang pernah Anda selesaikan; bagaimana proses dan dampaknya?",
    ]);
  };
  return <div className="grid gap-6 lg:grid-cols-[.8fr_1.2fr]"><div className="card-base p-5 sm:p-6"><PanelHeader icon={GraduationCap} title="Latihan wawancara" description="Gunakan pertanyaan ini untuk menyusun jawaban dengan metode STAR: Situasi, Tugas, Aksi, Hasil." /><Field label="Posisi yang dilamar" value={role} onChange={setRole} placeholder="Contoh: Customer Service" /><label className="label-base mt-4" htmlFor="experience">Tahap pengalaman</label><div className="relative"><select id="experience" value={experience} onChange={(e) => setExperience(e.target.value)} className="input-base appearance-none pr-10"><option value="fresh graduate">Fresh graduate / belum berpengalaman</option><option value="experienced">Sudah memiliki pengalaman kerja</option></select><ChevronDown className="pointer-events-none absolute right-3 top-3.5 h-4 w-4 text-ink-secondary" /></div><button type="button" onClick={createQuestions} className="btn-primary mt-5 w-full"><MessageSquareText className="h-4 w-4" /> Buat pertanyaan latihan</button></div><div className="card-base p-5 sm:p-6"><h3 className="font-heading text-lg font-bold text-brand-navy">Pertanyaan untuk latihan</h3>{questions.length ? <ol className="mt-4 space-y-3">{questions.map((question, index) => <li key={question} className="flex gap-3 rounded-xl border border-line p-4"><span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-brand-soft text-xs font-bold text-brand-primary">{index + 1}</span><p className="text-sm leading-relaxed text-ink">{question}</p></li>)}</ol> : <EmptyState icon={GraduationCap} text="Pilih posisi, lalu buat pertanyaan untuk mulai latihan." />}</div></div>;
}

function SalaryTool() {
  const [salary, setSalary] = useState("4000000");
  const [transport, setTransport] = useState("500000");
  const [meal, setMeal] = useState("500000");
  const total = [salary, transport, meal].reduce((sum, value) => sum + (Number(value) || 0), 0);
  return <div className="grid gap-6 lg:grid-cols-2"><div className="card-base p-5 sm:p-6"><PanelHeader icon={WalletCards} title="Kalkulator target pendapatan" description="Gambaran sederhana untuk membandingkan penawaran bulanan. Perhitungan belum memasukkan pajak, BPJS, atau potongan perusahaan." /><MoneyField label="Gaji pokok per bulan" value={salary} onChange={setSalary} /><MoneyField label="Tunjangan transport per bulan" value={transport} onChange={setTransport} /><MoneyField label="Tunjangan makan per bulan" value={meal} onChange={setMeal} /></div><div className="card-base p-5 sm:p-6"><p className="text-sm font-semibold text-ink-secondary">Estimasi pendapatan bruto</p><p className="mt-2 font-heading text-3xl font-extrabold text-brand-primary sm:text-4xl">{toRupiah(total)}</p><p className="mt-1 text-sm text-ink-secondary">per bulan sebelum potongan</p><div className="mt-6 divide-y divide-line rounded-xl border border-line"><SummaryRow label="Gaji pokok" value={Number(salary) || 0} /><SummaryRow label="Transport" value={Number(transport) || 0} /><SummaryRow label="Makan" value={Number(meal) || 0} /><SummaryRow label="Estimasi setahun" value={total * 12} strong /></div><p className="mt-5 rounded-xl bg-surface-soft p-4 text-xs leading-relaxed text-ink-secondary">Bandingkan angka ini dengan biaya hidup, lokasi kerja, jam kerja, peluang belajar, serta benefit lain. Konfirmasi detail kompensasi langsung kepada perusahaan sebelum menerima penawaran.</p></div></div>;
}

function ApplicationTracker() {
  const [items, setItems] = useState<Application[]>([]);
  const [trackerReady, setTrackerReady] = useState(false);
  const [company, setCompany] = useState("");
  const [role, setRole] = useState("");
  const [date, setDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [note, setNote] = useState("");
  const { toast } = useToast();
  useEffect(() => {
    try {
      const saved = window.localStorage.getItem("lsh-application-tracker");
      if (saved) setItems(JSON.parse(saved) as Application[]);
    } catch {
      // Local storage can be unavailable or its previous data can be malformed.
    } finally {
      setTrackerReady(true);
    }
  }, []);
  useEffect(() => {
    if (!trackerReady) return;
    try {
      window.localStorage.setItem("lsh-application-tracker", JSON.stringify(items));
    } catch {
      // Keep the tool usable when persistent browser storage is unavailable.
    }
  }, [items, trackerReady]);
  function add(event: FormEvent) { event.preventDefault(); if (!company.trim() || !role.trim()) { toast("Isi nama perusahaan dan posisi terlebih dahulu.", "error"); return; } setItems((current) => [{ id: crypto.randomUUID(), company: company.trim(), role: role.trim(), date, note: note.trim(), status: "Disiapkan" }, ...current]); setCompany(""); setRole(""); setNote(""); toast("Lamaran ditambahkan dan disimpan di perangkat ini.", "success"); }
  function updateStatus(id: string, status: ApplicationStatus) { setItems((current) => current.map((item) => item.id === id ? { ...item, status } : item)); }
  return <div className="grid gap-6 lg:grid-cols-[.8fr_1.2fr]"><div className="card-base p-5 sm:p-6"><PanelHeader icon={ClipboardCheck} title="Tracker lamaran" description="Catat lamaran Anda agar tindak lanjut dan jadwal wawancara tidak terlewat. Data hanya disimpan di browser ini." /><form onSubmit={add} className="space-y-4"><Field label="Nama perusahaan" value={company} onChange={setCompany} placeholder="Contoh: PT Andalas Maju" /><Field label="Posisi" value={role} onChange={setRole} placeholder="Contoh: Staff Administrasi" /><label className="label-base" htmlFor="apply-date">Tanggal</label><input id="apply-date" type="date" className="input-base" value={date} onChange={(event) => setDate(event.target.value)} /><Field label="Catatan (opsional)" value={note} onChange={setNote} placeholder="Kontak HR, tautan lowongan, atau langkah berikutnya" multiline /><button type="submit" className="btn-primary w-full"><Plus className="h-4 w-4" /> Tambah lamaran</button></form></div><div className="card-base p-5 sm:p-6"><div className="flex items-center justify-between gap-3"><div><h3 className="font-heading text-lg font-bold text-brand-navy">Lamaran tersimpan</h3><p className="mt-1 text-xs text-ink-secondary">{items.length} lamaran dicatat</p></div><BriefcaseBusiness className="h-5 w-5 text-brand-primary" /></div>{items.length ? <div className="mt-5 space-y-3">{items.map((item) => <article key={item.id} className="rounded-xl border border-line p-4"><div className="flex gap-3"><div className="min-w-0 flex-1"><h4 className="truncate text-sm font-bold text-brand-navy">{item.role}</h4><p className="mt-0.5 text-sm text-ink-secondary">{item.company}</p></div><button type="button" onClick={() => setItems((current) => current.filter((entry) => entry.id !== item.id))} className="rounded-lg p-2 text-ink-muted hover:bg-[#FDECEE] hover:text-danger" aria-label={`Hapus lamaran ${item.role} di ${item.company}`}><Trash2 className="h-4 w-4" /></button></div><div className="mt-3 flex flex-wrap items-center gap-2"><select value={item.status} onChange={(event) => updateStatus(item.id, event.target.value as ApplicationStatus)} className={`rounded-lg border-0 px-2.5 py-1.5 text-xs font-semibold ${statusStyles[item.status]}`} aria-label={`Status lamaran ${item.role}`} >{(Object.keys(statusStyles) as ApplicationStatus[]).map((status) => <option key={status} value={status}>{status}</option>)}</select><span className="text-xs text-ink-muted">{new Date(`${item.date}T00:00:00`).toLocaleDateString("id-ID", { day: "numeric", month: "short", year: "numeric" })}</span></div>{item.note && <p className="mt-3 rounded-lg bg-surface-soft px-3 py-2 text-xs leading-relaxed text-ink-secondary">{item.note}</p>}</article>)}</div> : <EmptyState icon={ClipboardCheck} text="Belum ada lamaran yang dicatat. Tambahkan dari formulir di samping." />}</div></div>;
}

function Field({ label, value, onChange, placeholder, multiline = false }: { label: string; value: string; onChange: (value: string) => void; placeholder: string; multiline?: boolean }) {
  const id = `field-${label.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`;
  return <div><label className="label-base" htmlFor={id}>{label}</label>{multiline ? <textarea id={id} value={value} onChange={(event) => onChange(event.target.value)} className="input-base min-h-24 resize-y" placeholder={placeholder} /> : <input id={id} value={value} onChange={(event) => onChange(event.target.value)} className="input-base" placeholder={placeholder} />}</div>;
}

function MoneyField({ label, value, onChange }: { label: string; value: string; onChange: (value: string) => void }) { return <div className="mb-4"><label className="label-base">{label}</label><div className="relative"><span className="pointer-events-none absolute left-4 top-3 text-sm text-ink-secondary">Rp</span><input type="number" min="0" inputMode="numeric" value={value} onChange={(event) => onChange(event.target.value)} className="input-base pl-10" /></div></div>; }
function SummaryRow({ label, value, strong = false }: { label: string; value: number; strong?: boolean }) { return <div className={`flex items-center justify-between gap-3 px-4 py-3 text-sm ${strong ? "font-bold text-brand-navy" : "text-ink-secondary"}`}><span>{label}</span><span className="tabular-nums">{toRupiah(value)}</span></div>; }
function EmptyState({ icon: Icon, text }: { icon: typeof FileSearch; text: string }) { return <div className="flex min-h-56 flex-col items-center justify-center px-5 text-center"><span className="flex h-12 w-12 items-center justify-center rounded-xl bg-surface-soft text-ink-muted"><Icon className="h-5 w-5" /></span><p className="mt-4 max-w-xs text-sm leading-relaxed text-ink-secondary">{text}</p></div>; }
