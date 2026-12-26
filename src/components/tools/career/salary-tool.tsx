"use client";

import { useEffect, useMemo, useState } from "react";
import { Calculator, TrendingUp, WalletCards } from "lucide-react";
import { useToast } from "@/components/ui/toast";
import { downloadDocx, downloadPdf, type DocBlock } from "./export";
import { calculateBudget, calculateSalary, PTKP_OPTIONS, type PtkpKey } from "./salary-calc";
import {
  CheckRow,
  DownloadButtons,
  InfoNote,
  LocalSaveNote,
  PanelHeader,
  readStorage,
  SelectField,
  formatRupiah,
  writeStorage,
} from "./shared";

type SalaryForm = {
  base: string;
  transport: string;
  meal: string;
  other: string;
  ptkp: PtkpKey;
  bpjsKesehatan: boolean;
  bpjsJp: boolean;
  bpjsJht: boolean;
  pph21: boolean;
  housing: string;
  food: string;
  costTransport: string;
  bills: string;
  debt: string;
  costOther: string;
  savings: string;
};

const STORAGE_KEY = "lsh-salary-plan-v2";

const DEFAULT_FORM: SalaryForm = {
  base: "4000000",
  transport: "500000",
  meal: "500000",
  other: "0",
  ptkp: "TK/0",
  bpjsKesehatan: true,
  bpjsJp: true,
  bpjsJht: true,
  pph21: true,
  housing: "1500000",
  food: "1200000",
  costTransport: "400000",
  bills: "300000",
  debt: "0",
  costOther: "300000",
  savings: "500000",
};

const STRING_KEYS: Array<keyof SalaryForm> = [
  "base",
  "transport",
  "meal",
  "other",
  "housing",
  "food",
  "costTransport",
  "bills",
  "debt",
  "costOther",
  "savings",
];

const BOOLEAN_KEYS = ["bpjsKesehatan", "bpjsJp", "bpjsJht", "pph21"] as const;

function toNumber(value: string) {
  const parsed = Number(value);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : 0;
}

function MoneyField({ label, value, onChange }: { label: string; value: string; onChange: (value: string) => void }) {
  const id = `money-${label.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`;
  return (
    <div>
      <label className="label-base" htmlFor={id}>
        {label}
      </label>
      <div className="relative">
        <span className="pointer-events-none absolute left-4 top-3 text-sm text-ink-secondary">Rp</span>
        <input
          id={id}
          type="number"
          min="0"
          step="50000"
          inputMode="numeric"
          value={value}
          onChange={(event) => onChange(event.target.value)}
          className="input-base pl-10 tabular-nums"
          placeholder="0"
        />
      </div>
    </div>
  );
}

function BreakdownRow({
  label,
  value,
  strong = false,
  accent = false,
  deduction = false,
}: {
  label: string;
  value: number;
  strong?: boolean;
  accent?: boolean;
  deduction?: boolean;
}) {
  return (
    <div className={`flex items-center justify-between gap-3 px-4 py-2.5 text-sm ${strong ? "font-bold text-brand-navy" : "text-ink-secondary"}`}>
      <span>{label}</span>
      <span className={`tabular-nums ${accent ? "text-brand-primary" : ""}`}>{deduction ? `- ${formatRupiah(value)}` : formatRupiah(value)}</span>
    </div>
  );
}

export function SalaryTool() {
  const [form, setForm] = useState<SalaryForm>(DEFAULT_FORM);
  const [ready, setReady] = useState(false);
  const { toast } = useToast();

  useEffect(() => {
    const saved = readStorage<Record<string, unknown> | null>(STORAGE_KEY, null);
    if (saved && typeof saved === "object") {
      const merged: SalaryForm = { ...DEFAULT_FORM };
      const record = merged as unknown as Record<string, unknown>;
      for (const key of STRING_KEYS) {
        if (typeof saved[key] === "string") record[key] = saved[key];
      }
      for (const key of BOOLEAN_KEYS) {
        if (typeof saved[key] === "boolean") record[key] = saved[key];
      }
      if (typeof saved.ptkp === "string" && PTKP_OPTIONS.some((option) => option.value === saved.ptkp)) {
        merged.ptkp = saved.ptkp as PtkpKey;
      }
      setForm(merged);
    }
    setReady(true);
  }, []);

  useEffect(() => {
    if (!ready) return;
    writeStorage(STORAGE_KEY, form);
  }, [form, ready]);

  function update<K extends keyof SalaryForm>(key: K, value: SalaryForm[K]) {
    setForm((previous) => ({ ...previous, [key]: value }));
  }

  const salary = useMemo(
    () =>
      calculateSalary({
        base: toNumber(form.base),
        transport: toNumber(form.transport),
        meal: toNumber(form.meal),
        other: toNumber(form.other),
        ptkp: form.ptkp,
        bpjsKesehatan: form.bpjsKesehatan,
        bpjsJp: form.bpjsJp,
        bpjsJht: form.bpjsJht,
        pph21: form.pph21,
      }),
    [form],
  );

  const budget = useMemo(
    () =>
      calculateBudget({
        housing: toNumber(form.housing),
        food: toNumber(form.food),
        transport: toNumber(form.costTransport),
        bills: toNumber(form.bills),
        debt: toNumber(form.debt),
        other: toNumber(form.costOther),
        savings: toNumber(form.savings),
      }),
    [form],
  );

  const difference = salary.netMonthly - budget.targetNet;

  function buildBlocks(): DocBlock[] {
    const dateText = new Date().toLocaleDateString("id-ID", { day: "numeric", month: "long", year: "numeric" });
    const blocks: DocBlock[] = [
      { type: "title", text: "Rencana Gaji dan Kebutuhan Bulanan" },
      { type: "subtitle", text: `Estimasi dibuat ${dateText}` },
      { type: "heading", text: "Pendapatan" },
      { type: "keyValue", label: "Gaji pokok", value: formatRupiah(salary.base) },
      { type: "keyValue", label: "Tunjangan transport", value: formatRupiah(salary.transport) },
      { type: "keyValue", label: "Tunjangan makan", value: formatRupiah(salary.meal) },
      { type: "keyValue", label: "Tunjangan lain", value: formatRupiah(salary.other) },
      { type: "keyValue", label: "Total pendapatan bruto per bulan", value: formatRupiah(salary.grossMonthly) },
      { type: "heading", text: "Estimasi potongan" },
      { type: "keyValue", label: "BPJS Kesehatan (1%)", value: formatRupiah(salary.bpjsKesehatan) },
      { type: "keyValue", label: "BPJS Jaminan Pensiun (1%)", value: formatRupiah(salary.bpjsJp) },
      { type: "keyValue", label: "BPJS Jaminan Hari Tua (2%)", value: formatRupiah(salary.bpjsJht) },
      { type: "keyValue", label: "PPh 21 (estimasi)", value: formatRupiah(salary.pph21Monthly) },
      { type: "keyValue", label: "Total potongan", value: formatRupiah(salary.totalDeductions) },
      { type: "heading", text: "Estimasi gaji bersih" },
      { type: "keyValue", label: "Per bulan", value: formatRupiah(salary.netMonthly) },
      { type: "keyValue", label: "Per tahun", value: formatRupiah(salary.netAnnual) },
      { type: "heading", text: "Kebutuhan bulanan" },
      { type: "keyValue", label: "Kos atau sewa", value: formatRupiah(budget.housing) },
      { type: "keyValue", label: "Makan", value: formatRupiah(budget.food) },
      { type: "keyValue", label: "Transport kerja", value: formatRupiah(budget.transport) },
      { type: "keyValue", label: "Tagihan dan internet", value: formatRupiah(budget.bills) },
      { type: "keyValue", label: "Cicilan", value: formatRupiah(budget.debt) },
      { type: "keyValue", label: "Kebutuhan lain", value: formatRupiah(budget.other) },
      { type: "keyValue", label: "Total kebutuhan bulanan", value: formatRupiah(budget.totalCost) },
      { type: "keyValue", label: "Target tabungan per bulan", value: formatRupiah(budget.savings) },
      { type: "keyValue", label: "Target pendapatan bersih", value: formatRupiah(budget.targetNet) },
      { type: "heading", text: "Evaluasi" },
      {
        type: "keyValue",
        label: "Status target",
        value:
          difference >= 0
            ? `Sesuai target, sisa ${formatRupiah(difference)} per bulan`
            : `Kurang ${formatRupiah(Math.abs(difference))} per bulan dari target`,
      },
      { type: "keyValue", label: "Status PTKP", value: form.ptkp },
      { type: "divider" },
      {
        type: "paragraph",
        text: "Catatan: angka adalah estimasi kasar. Iuran BPJS, tarif PPh 21, dan potongan perusahaan dapat berbeda sesuai peraturan yang berlaku dan kebijakan perusahaan. Konfirmasi rincian slip gaji kepada bagian payroll.",
      },
    ];
    return blocks;
  }

  async function handleDownload(format: "pdf" | "docx") {
    if (salary.grossMonthly <= 0) {
      toast("Isi gaji pokok atau tunjangan terlebih dahulu sebelum mengunduh.", "error");
      return;
    }
    try {
      const blocks = buildBlocks();
      if (format === "pdf") {
        await downloadPdf("Rencana-Gaji-dan-Kebutuhan.pdf", blocks, { title: "Rencana Gaji dan Kebutuhan Bulanan" });
        toast("Ringkasan gaji PDF berhasil diunduh.", "success");
      } else {
        await downloadDocx("Rencana-Gaji-dan-Kebutuhan.docx", blocks, { title: "Rencana Gaji dan Kebutuhan Bulanan" });
        toast("Ringkasan gaji Word berhasil diunduh.", "success");
      }
    } catch {
      toast(`Gagal membuat file ${format === "pdf" ? "PDF" : "Word"}. Silakan coba lagi.`, "error");
    }
  }

  return (
    <div className="grid gap-6 lg:grid-cols-[1.02fr_.98fr]">
      <div className="space-y-4 sm:space-y-6">
        <div className="card-base p-5 sm:p-6">
          <PanelHeader
            icon={WalletCards}
            title="Kalkulator gaji dan target pendapatan"
            description="Hitung estimasi gaji bersih setelah BPJS dan PPh 21, lalu bandingkan dengan kebutuhan bulanan dan target tabungan Anda."
          />
          <h3 className="mb-4 text-sm font-bold text-brand-navy">Pendapatan bulanan (bruto)</h3>
          <div className="grid gap-4 sm:grid-cols-2">
            <MoneyField label="Gaji pokok" value={form.base} onChange={(value) => update("base", value)} />
            <MoneyField label="Tunjangan transport" value={form.transport} onChange={(value) => update("transport", value)} />
            <MoneyField label="Tunjangan makan" value={form.meal} onChange={(value) => update("meal", value)} />
            <MoneyField label="Tunjangan lain" value={form.other} onChange={(value) => update("other", value)} />
          </div>

          <div className="mt-5 border-t border-line pt-5">
            <SelectField
              label="Status PTKP (untuk estimasi PPh 21)"
              value={form.ptkp}
              onChange={(value) => update("ptkp", value as PtkpKey)}
              options={PTKP_OPTIONS.map((option) => ({ value: option.value, label: option.label }))}
            />
            <div className="mt-4 grid gap-2.5 sm:grid-cols-2">
              <CheckRow
                checked={form.bpjsKesehatan}
                onChange={(checked) => update("bpjsKesehatan", checked)}
                label="BPJS Kesehatan karyawan (1%)"
              />
              <CheckRow checked={form.bpjsJp} onChange={(checked) => update("bpjsJp", checked)} label="BPJS Jaminan Pensiun karyawan (1%)" />
              <CheckRow checked={form.bpjsJht} onChange={(checked) => update("bpjsJht", checked)} label="BPJS Jaminan Hari Tua karyawan (2%)" />
              <CheckRow checked={form.pph21} onChange={(checked) => update("pph21", checked)} label="Hitung estimasi PPh 21" />
            </div>
          </div>
        </div>

        <div className="card-base p-5 sm:p-6">
          <h3 className="mb-4 text-sm font-bold text-brand-navy">Kebutuhan bulanan dan target tabungan</h3>
          <div className="grid gap-4 sm:grid-cols-2">
            <MoneyField label="Kos atau sewa" value={form.housing} onChange={(value) => update("housing", value)} />
            <MoneyField label="Makan" value={form.food} onChange={(value) => update("food", value)} />
            <MoneyField label="Transport kerja" value={form.costTransport} onChange={(value) => update("costTransport", value)} />
            <MoneyField label="Tagihan dan internet" value={form.bills} onChange={(value) => update("bills", value)} />
            <MoneyField label="Cicilan" value={form.debt} onChange={(value) => update("debt", value)} />
            <MoneyField label="Kebutuhan lain" value={form.costOther} onChange={(value) => update("costOther", value)} />
            <MoneyField label="Target tabungan per bulan" value={form.savings} onChange={(value) => update("savings", value)} />
          </div>
        </div>
        <LocalSaveNote text="Angka yang Anda isi tersimpan otomatis di browser ini." />
      </div>

      <div className="space-y-4 sm:space-y-6">
        <div className="card-base p-5 sm:p-6">
          <p className="text-sm font-semibold text-ink-secondary">Estimasi gaji bersih per bulan</p>
          <p className="mt-2 break-words font-heading text-3xl font-extrabold text-brand-primary sm:text-4xl">{formatRupiah(salary.netMonthly)}</p>
          <p className="mt-1 text-sm text-ink-secondary">dari {formatRupiah(salary.grossMonthly)} bruto per bulan</p>

          <div className="mt-5 divide-y divide-line rounded-xl border border-line">
            <BreakdownRow label="Gaji pokok" value={salary.base} />
            <BreakdownRow label="Tunjangan transport" value={salary.transport} />
            <BreakdownRow label="Tunjangan makan" value={salary.meal} />
            <BreakdownRow label="Tunjangan lain" value={salary.other} />
            <BreakdownRow label="Total pendapatan bruto" value={salary.grossMonthly} strong />
            <BreakdownRow label="BPJS Kesehatan (1%)" value={salary.bpjsKesehatan} deduction />
            <BreakdownRow label="BPJS Jaminan Pensiun (1%)" value={salary.bpjsJp} deduction />
            <BreakdownRow label="BPJS Jaminan Hari Tua (2%)" value={salary.bpjsJht} deduction />
            <BreakdownRow label="PPh 21 (estimasi)" value={salary.pph21Monthly} deduction />
            <BreakdownRow label="Total potongan" value={salary.totalDeductions} deduction />
            <BreakdownRow label="Estimasi gaji bersih" value={salary.netMonthly} strong accent />
          </div>
          <p className="mt-2.5 text-xs leading-relaxed text-ink-muted">
            Estimasi PPh 21 memakai tarif progresif, pengurang biaya jabatan 5% (maksimal Rp6 juta per tahun), iuran JP/JHT karyawan, dan PTKP {form.ptkp}.
          </p>
          <DownloadButtons className="mt-4" onPdf={() => handleDownload("pdf")} onWord={() => handleDownload("docx")} />
        </div>

        <div className="card-base p-5 sm:p-6">
          <h3 className="flex items-center gap-2 font-heading text-base font-bold text-brand-navy">
            <TrendingUp className="h-4 w-4 text-brand-primary" /> Kebutuhan dan target
          </h3>
          <div className="mt-4 divide-y divide-line rounded-xl border border-line">
            <BreakdownRow label="Total kebutuhan bulanan" value={budget.totalCost} />
            <BreakdownRow label="Target tabungan per bulan" value={budget.savings} />
            <BreakdownRow label="Target pendapatan bersih" value={budget.targetNet} strong />
            <BreakdownRow label="Estimasi gaji bersih setahun" value={salary.netAnnual} strong accent />
          </div>
          <div
            className={`mt-4 rounded-xl p-4 text-sm leading-relaxed ${
              difference >= 0 ? "bg-[#E7F7F0] text-[#0F6B4B]" : "bg-[#FDECEE] text-[#9B2C3A]"
            }`}
          >
            {difference >= 0 ? (
              <>
                Penawaran ini sesuai target. Sisa <span className="font-bold">{formatRupiah(difference)}</span> per bulan setelah kebutuhan dan tabungan.
              </>
            ) : (
              <>
                Masih kurang <span className="font-bold">{formatRupiah(Math.abs(difference))}</span> per bulan dari target. Pertimbangkan negosiasi gaji atau menyesuaikan rencana tabungan.
              </>
            )}
          </div>
        </div>

        <InfoNote>
          <Calculator className="mr-1 inline h-3.5 w-3.5" /> Hasil ini adalah estimasi, bukan perhitungan resmi. Besaran iuran BPJS, PTKP, dan PPh 21 dapat berubah sesuai aturan yang berlaku. Konfirmasi rincian gaji dan potongan kepada bagian payroll perusahaan.
        </InfoNote>
      </div>
    </div>
  );
}
