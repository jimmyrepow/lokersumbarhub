"use client";

import { useState } from "react";
import Image from "next/image";
import {
  Calculator,
  CheckCircle2,
  ClipboardCheck,
  FileSearch,
  GraduationCap,
  LayoutGrid,
  MessageSquareText,
  Sparkles,
  X,
} from "lucide-react";
import { ApplicationTracker } from "./career/tracker-tool";
import { CoverLetterTool } from "./career/cover-letter-tool";
import { CvCheckTool } from "./career/cv-check-tool";
import { InterviewTool } from "./career/interview-tool";
import { SalaryTool } from "./career/salary-tool";

type ToolId = "letter" | "cv" | "interview" | "salary" | "tracker";

const tools: Array<{ id: ToolId; title: string; shortTitle: string; description: string; mobileDescription: string; icon: typeof FileSearch }> = [
  { id: "letter", title: "Surat Lamaran", shortTitle: "Surat", description: "Buat surat lamaran lengkap lalu unduh PDF atau Word.", mobileDescription: "Buat surat & unduh PDF/Word.", icon: MessageSquareText },
  { id: "cv", title: "Cek CV", shortTitle: "Cek CV", description: "Periksa kelengkapan CV dan kata kunci posisi, unduh laporannya.", mobileDescription: "Cek CV & unduh laporan.", icon: FileSearch },
  { id: "interview", title: "Latihan Interview", shortTitle: "Interview", description: "Latihan pertanyaan sesuai posisi dengan panduan STAR, unduh PDF/Word.", mobileDescription: "Latihan tanya jawab + unduh.", icon: GraduationCap },
  { id: "salary", title: "Target Gaji", shortTitle: "Gaji", description: "Hitung estimasi gaji bersih, kebutuhan bulanan, dan target tabungan.", mobileDescription: "Hitung gaji bersih.", icon: Calculator },
  { id: "tracker", title: "Tracker Lamaran", shortTitle: "Tracker", description: "Catat lamaran, pantau progres, dan ekspor ke CSV, PDF, atau Word.", mobileDescription: "Pantau progres lamaran.", icon: ClipboardCheck },
];

export function CareerToolsHub() {
  const [activeTool, setActiveTool] = useState<ToolId>("letter");
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const active = tools.find((tool) => tool.id === activeTool) ?? tools[0];
  const ActiveIcon = active.icon;

  function selectTool(id: ToolId) {
    setActiveTool(id);
    setMobileNavOpen(false);
  }

  return (
    <div className="lg:pb-0">
      <section className="border-b border-line bg-brand-pale">
        <div className="container-main py-8 sm:py-12 lg:py-16">
          <div className="grid items-center gap-6 lg:grid-cols-[minmax(0,1fr)_320px]">
            <div className="max-w-3xl">
              <span className="inline-flex items-center gap-2 rounded-full bg-brand-soft px-3 py-1.5 text-xs font-bold text-brand-primary">
                <Sparkles className="h-3.5 w-3.5" /> LokerSumbarHub Tools
              </span>
              <h1 className="mt-4 font-heading text-[1.75rem] font-extrabold leading-tight text-brand-navy sm:text-4xl lg:text-5xl">
                Siapkan langkah karier <span className="sm:hidden">lebih rapi.</span><span className="hidden sm:inline">Anda dengan lebih rapi.</span>
              </h1>
              <p className="mt-3 max-w-2xl text-sm leading-relaxed text-ink-secondary sm:mt-4 sm:text-lg">
                <span className="sm:hidden">Pilih tool, isi data, lalu unduh hasilnya sebagai PDF atau Word. Data aman di browser Anda.</span>
                <span className="hidden sm:inline">
                  Tool praktis untuk menyiapkan surat lamaran, mengecek CV, berlatih wawancara, menghitung target gaji, dan memantau lamaran. Semua hasil bisa diunduh sebagai PDF atau Word. Data diproses di browser Anda dan tidak dikirim ke server.
                </span>
              </p>
            </div>
            <div className="hidden justify-center rounded-2xl border border-line bg-[#F5F9FF] p-3 lg:flex">
              <Image
                src="/images/sumbarhub/modern-cv-builder-illustration.webp"
                alt="Ilustrasi menyiapkan CV dan dokumen lamaran kerja"
                width={360}
                height={240}
                sizes="320px"
                className="h-auto w-full object-contain"
              />
            </div>
          </div>

          <div className="mt-6 -mx-4 overflow-x-auto px-4 pb-1 sm:mx-0 sm:mt-8 sm:overflow-visible sm:px-0 sm:pb-0">
            <div className="flex gap-2 sm:grid sm:grid-cols-2 sm:gap-3 lg:grid-cols-5" role="tablist" aria-label="Pilih tool karier">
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
                    className={`shrink-0 rounded-xl border px-3 py-2.5 text-left transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-primary sm:min-w-0 sm:p-4 ${
                      selected ? "border-brand-primary bg-white shadow-soft" : "border-line bg-white/80 hover:border-brand-primary/50"
                    }`}
                  >
                    <span className="flex items-center gap-2 sm:block">
                      <span
                        className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg sm:h-9 sm:w-9 ${
                          selected ? "bg-brand-primary text-white" : "bg-brand-soft text-brand-primary"
                        }`}
                      >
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
                      className={`flex w-full items-start gap-3 rounded-xl px-3 py-3 text-left transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-primary ${
                        selected ? "bg-brand-soft text-brand-primary" : "text-ink-secondary hover:bg-surface-soft hover:text-brand-navy"
                      }`}
                    >
                      <span
                        className={`mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${
                          selected ? "bg-brand-primary text-white" : "border border-line bg-white text-brand-primary"
                        }`}
                      >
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
              <div className="flex min-w-0 items-center gap-2 text-sm font-semibold text-brand-navy">
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-brand-soft text-brand-primary">
                  <ActiveIcon className="h-4 w-4" />
                </span>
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
                className={`flex min-h-[56px] flex-col items-center justify-center gap-1 rounded-xl px-1 text-[10px] font-semibold transition ${
                  selected ? "bg-brand-soft text-brand-primary" : "text-ink-muted"
                }`}
                aria-label={tool.title}
                aria-pressed={selected}
              >
                <Icon className="h-4 w-4" />
                <span className="truncate">{tool.shortTitle}</span>
              </button>
            );
          })}
        </div>
      </div>

      {mobileNavOpen && (
        <div className="fixed inset-0 z-50 sm:hidden" role="dialog" aria-modal="true" aria-label="Pilih tool karier">
          <button
            type="button"
            className="absolute inset-0 bg-brand-navy/35"
            aria-label="Tutup menu tool"
            onClick={() => setMobileNavOpen(false)}
          />
          <div className="absolute inset-x-0 bottom-0 rounded-t-2xl border-t border-line bg-white p-4 pb-[calc(env(safe-area-inset-bottom)+1rem)] shadow-lift">
            <div className="mb-3 flex items-center justify-between gap-3">
              <div>
                <p className="text-sm font-bold text-brand-navy">Pilih tool</p>
                <p className="text-xs text-ink-secondary">Pindah tool tanpa scroll panjang.</p>
              </div>
              <button
                type="button"
                onClick={() => setMobileNavOpen(false)}
                className="rounded-lg p-2 text-ink-muted hover:bg-surface-soft"
                aria-label="Tutup"
              >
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
                    className={`flex items-center gap-3 rounded-xl border px-3 py-3 text-left ${
                      selected ? "border-brand-primary bg-brand-soft" : "border-line bg-white"
                    }`}
                  >
                    <span
                      className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ${
                        selected ? "bg-brand-primary text-white" : "bg-surface-soft text-brand-primary"
                      }`}
                    >
                      <Icon className="h-4 w-4" />
                    </span>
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
