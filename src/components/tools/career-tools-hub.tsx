"use client";

import { useState } from "react";
import Image from "next/image";
import {
  Calculator,
  ClipboardCheck,
  FileSearch,
  GraduationCap,
  MessageSquareText,
  Sparkles,
} from "lucide-react";
import { Modal } from "@/components/ui/modal";
import { ApplicationTracker } from "./career/tracker-tool";
import { CoverLetterTool } from "./career/cover-letter-tool";
import { CvCheckTool } from "./career/cv-check-tool";
import { InterviewTool } from "./career/interview-tool";
import { SalaryTool } from "./career/salary-tool";
import { ToolGuide } from "./career/guide";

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
  const [open, setOpen] = useState(false);
  const active = tools.find((tool) => tool.id === activeTool) ?? tools[0];

  function openTool(id: ToolId) {
    setActiveTool(id);
    setOpen(true);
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
                Siapkan langkah karier Anda dengan lebih rapi.
              </h1>
              <p className="mt-3 max-w-2xl text-sm leading-relaxed text-ink-secondary sm:mt-4 sm:text-lg">
                Pilih salah satu tool di bawah. Form akan terbuka dalam jendela (modal) agar halaman tetap ringkas. Semua hasil bisa diunduh sebagai PDF atau Word. Data diproses di browser Anda dan tidak dikirim ke server.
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

          <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
            {tools.map((tool) => {
              const Icon = tool.icon;
              return (
                <button
                  key={tool.id}
                  type="button"
                  onClick={() => openTool(tool.id)}
                  className="card-base flex flex-col gap-3 p-4 text-left transition hover:-translate-y-0.5 hover:border-brand-primary/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-primary"
                >
                  <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-soft text-brand-primary">
                    <Icon className="h-5 w-5" />
                  </span>
                  <span className="block text-sm font-bold text-brand-navy">{tool.title}</span>
                  <span className="block text-xs leading-relaxed text-ink-secondary">{tool.description}</span>
                  <span className="mt-auto inline-flex items-center gap-1 text-xs font-semibold text-brand-primary">
                    Buka tool
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      <section className="container-main py-8 sm:py-10">
        <div className="card-base p-5 sm:p-6">
          <h2 className="font-heading text-lg font-bold text-brand-navy">Cara memakai tool</h2>
          <ol className="mt-3 grid gap-2 text-sm leading-relaxed text-ink-secondary sm:grid-cols-2 lg:grid-cols-4">
            <li className="flex gap-2"><span className="font-bold text-brand-primary">1.</span> Pilih tool yang Anda butuhkan.</li>
            <li className="flex gap-2"><span className="font-bold text-brand-primary">2.</span> Klik &quot;Buka tool&quot; untuk membuka form di jendela.</li>
            <li className="flex gap-2"><span className="font-bold text-brand-primary">3.</span> Isi data, buat hasil, lalu periksa dan edit bila perlu.</li>
            <li className="flex gap-2"><span className="font-bold text-brand-primary">4.</span> Unduh PDF/Word atau ekspor data Anda.</li>
          </ol>
          <p className="mt-4 text-xs text-ink-muted">
            Tip: klik &quot;Lihat panduan lengkap&quot; di dalam jendela tool untuk langkah detail, tips, dan contoh.
          </p>
        </div>
      </section>

      <Modal
        open={open}
        onClose={() => setOpen(false)}
        title={active.title}
        description={active.description}
        className="sm:max-w-5xl"
      >
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap gap-2">
              {tools.map((tool) => {
                const Icon = tool.icon;
                const selected = activeTool === tool.id;
                return (
                  <button
                    key={tool.id}
                    type="button"
                    onClick={() => setActiveTool(tool.id)}
                    className={`inline-flex items-center gap-2 rounded-lg border px-3 py-2 text-xs font-semibold transition ${
                      selected ? "border-brand-primary bg-brand-soft text-brand-primary" : "border-line bg-white text-ink-secondary hover:border-brand-primary/40"
                    }`}
                  >
                    <Icon className="h-3.5 w-3.5" />
                    {tool.shortTitle}
                  </button>
                );
              })}
            </div>
            <ToolGuide tool={activeTool} />
          </div>

          <div className="rounded-xl border border-line bg-surface-soft/40 p-2 sm:p-3">
            {activeTool === "letter" && <CoverLetterTool />}
            {activeTool === "cv" && <CvCheckTool />}
            {activeTool === "interview" && <InterviewTool />}
            {activeTool === "salary" && <SalaryTool />}
            {activeTool === "tracker" && <ApplicationTracker />}
          </div>
        </div>
      </Modal>

      <div className="h-16 sm:hidden" aria-hidden="true" />
    </div>
  );
}
