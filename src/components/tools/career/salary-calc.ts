export type PtkpKey = "TK/0" | "TK/1" | "TK/2" | "TK/3" | "K/0" | "K/1" | "K/2" | "K/3";

export const PTKP_OPTIONS: Array<{ value: PtkpKey; label: string; amount: number }> = [
  { value: "TK/0", label: "TK/0 - Belum menikah, 0 tanggungan", amount: 54_000_000 },
  { value: "TK/1", label: "TK/1 - Belum menikah, 1 tanggungan", amount: 58_500_000 },
  { value: "TK/2", label: "TK/2 - Belum menikah, 2 tanggungan", amount: 63_000_000 },
  { value: "TK/3", label: "TK/3 - Belum menikah, 3 tanggungan", amount: 67_500_000 },
  { value: "K/0", label: "K/0 - Menikah, 0 tanggungan", amount: 58_500_000 },
  { value: "K/1", label: "K/1 - Menikah, 1 tanggungan", amount: 63_000_000 },
  { value: "K/2", label: "K/2 - Menikah, 2 tanggungan", amount: 67_500_000 },
  { value: "K/3", label: "K/3 - Menikah, 3 tanggungan", amount: 72_000_000 },
];

// Batas upah untuk iuran pekerja. Nilai ini mengikuti aturan yang berlaku umum
// dan dapat berubah; hasil kalkulator adalah estimasi, bukan perhitungan resmi.
export const BPJS_KESEHATAN_CAP = 12_000_000;
export const BPJS_JP_CAP = 10_547_400;

export type SalaryInput = {
  base: number;
  transport: number;
  meal: number;
  other: number;
  ptkp: PtkpKey;
  bpjsKesehatan: boolean;
  bpjsJp: boolean;
  bpjsJht: boolean;
  pph21: boolean;
};

export type SalaryResult = {
  base: number;
  transport: number;
  meal: number;
  other: number;
  grossMonthly: number;
  grossAnnual: number;
  bpjsKesehatan: number;
  bpjsJp: number;
  bpjsJht: number;
  pph21Monthly: number;
  totalDeductions: number;
  netMonthly: number;
  netAnnual: number;
};

export type CostInput = {
  housing: number;
  food: number;
  transport: number;
  bills: number;
  debt: number;
  other: number;
  savings: number;
};

export type BudgetResult = {
  housing: number;
  food: number;
  transport: number;
  bills: number;
  debt: number;
  other: number;
  savings: number;
  totalCost: number;
  targetNet: number;
};

function safe(value: number) {
  return Number.isFinite(value) && value > 0 ? value : 0;
}

export function progressiveTax(pkp: number) {
  const brackets = [
    { limit: 60_000_000, rate: 0.05 },
    { limit: 250_000_000, rate: 0.15 },
    { limit: 500_000_000, rate: 0.25 },
    { limit: 5_000_000_000, rate: 0.3 },
    { limit: Number.POSITIVE_INFINITY, rate: 0.35 },
  ];
  let remaining = Math.max(0, pkp);
  let tax = 0;
  let previous = 0;
  for (const bracket of brackets) {
    if (remaining <= 0) break;
    const taxable = Math.min(remaining, bracket.limit - previous);
    tax += taxable * bracket.rate;
    remaining -= taxable;
    previous = bracket.limit;
  }
  return Math.round(tax);
}

export function calculateSalary(input: SalaryInput): SalaryResult {
  const base = safe(input.base);
  const transport = safe(input.transport);
  const meal = safe(input.meal);
  const other = safe(input.other);
  const grossMonthly = base + transport + meal + other;
  const grossAnnual = grossMonthly * 12;

  const bpjsKesehatan = input.bpjsKesehatan ? Math.round(Math.min(grossMonthly, BPJS_KESEHATAN_CAP) * 0.01) : 0;
  const bpjsJp = input.bpjsJp ? Math.round(Math.min(grossMonthly, BPJS_JP_CAP) * 0.01) : 0;
  const bpjsJht = input.bpjsJht ? Math.round(grossMonthly * 0.02) : 0;

  let pph21Monthly = 0;
  if (input.pph21) {
    const ptkp = PTKP_OPTIONS.find((option) => option.value === input.ptkp)?.amount ?? 54_000_000;
    const biayaJabatan = Math.min(grossAnnual * 0.05, 6_000_000);
    const deductibleBpjs = (bpjsJp + bpjsJht) * 12;
    const pkpRaw = Math.max(0, grossAnnual - biayaJabatan - deductibleBpjs - ptkp);
    const pkp = Math.floor(pkpRaw / 1000) * 1000;
    pph21Monthly = Math.round(progressiveTax(pkp) / 12);
  }

  const totalDeductions = bpjsKesehatan + bpjsJp + bpjsJht + pph21Monthly;
  const netMonthly = grossMonthly - totalDeductions;

  return {
    base,
    transport,
    meal,
    other,
    grossMonthly,
    grossAnnual,
    bpjsKesehatan,
    bpjsJp,
    bpjsJht,
    pph21Monthly,
    totalDeductions,
    netMonthly,
    netAnnual: netMonthly * 12,
  };
}

export function calculateBudget(input: CostInput): BudgetResult {
  const housing = safe(input.housing);
  const food = safe(input.food);
  const transport = safe(input.transport);
  const bills = safe(input.bills);
  const debt = safe(input.debt);
  const other = safe(input.other);
  const savings = safe(input.savings);
  const totalCost = housing + food + transport + bills + debt + other;
  return {
    housing,
    food,
    transport,
    bills,
    debt,
    other,
    savings,
    totalCost,
    targetNet: totalCost + savings,
  };
}
