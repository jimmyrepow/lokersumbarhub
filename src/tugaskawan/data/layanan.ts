import type { Feature, PricingPlan, ServiceHighlight } from "@/tugaskawan/types/content";

export const serviceHighlights: ServiceHighlight[] = [
  {
    label: "Website Development",
    title: "Landing page sampai sistem informasi",
    description:
      "Struktur rapi, responsif, dan siap dipakai — dari company profile sampai dashboard internal.",
    points: ["Responsif", "Struktur data jelas", "Mudah dirawat"],
  },
  {
    label: "Data Processing",
    title: "Dari data mentah jadi laporan siap pakai",
    description:
      "Input, cleaning, analisis, sampai visualisasi dan dashboard agar data mudah dibaca.",
    points: ["Excel & spreadsheet", "Analisis", "Visualisasi"],
  },
  {
    label: "Academic & Creative Support",
    title: "Pendampingan akademik dan desain dokumen",
    description:
      "Formatting, editing, presentasi, sampai kebutuhan visual untuk tugas maupun project.",
    points: ["Formatting", "Editing", "Desain presentasi"],
  },
];

export const pricingPlans: PricingPlan[] = [
  {
    num: "01",
    title: "Tugas & Akademik",
    description: "Untuk tugas, esai, makalah, dan pendampingan belajar.",
    points: ["Pendampingan dan editing", "Formatting dan proofreading"],
    value: "Akademik",
  },
  {
    num: "02",
    title: "Website & Project",
    description: "Untuk landing page, company profile, sistem, dan olah data.",
    points: ["Struktur dan tampilan responsif", "Estimasi dibicarakan di awal"],
    value: "Website & Programming",
    highlighted: true,
  },
  {
    num: "03",
    title: "Dokumen & Kreatif",
    description: "Untuk desain presentasi, poster, CV, dan editing multimedia.",
    points: ["Revisi sesuai cakupan", "File final siap pakai"],
    value: "Dokumen & Desain",
  },
];

export const serviceAdvantages: Feature[] = [
  {
    title: "Berbagai layanan",
    description: "Lima kategori kebutuhan yang sering muncul, dari tugas sampai project kreatif.",
  },
  {
    title: "Sesuai kebutuhan",
    description: "Cakupan dan estimasi dibicarakan dulu, jadi tidak ada janji yang mengambang.",
  },
  {
    title: "Hasil rapi",
    description: "Struktur, format, dan detail diperiksa sebelum file dikirim.",
  },
  {
    title: "Bisa revisi",
    description: "Masukan Anda dipakai untuk menyempurnakan hasil selama masih dalam cakupan.",
  },
  {
    title: "Komunikasi mudah",
    description: "Proses bisa dilakukan online lewat WhatsApp atau Instagram.",
  },
  {
    title: "Tersimpan aman",
    description: "Permintaan konsultasi tersimpan di database supaya tidak ada yang terlewat.",
  },
];
