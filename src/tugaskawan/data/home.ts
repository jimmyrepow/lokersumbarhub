import type { Feature, Highlight, Step } from "@/tugaskawan/types/content";

export const heroHighlights: Highlight[] = [
  { key: "5+", value: "Kategori layanan" },
  { key: "Online", value: "Proses fleksibel" },
  { key: "Rapi", value: "Hasil siap pakai" },
];

export const processSteps: Step[] = [
  {
    num: "01",
    title: "Hubungi & ceritakan",
    description: "Gunakan form konsultasi, lalu sampaikan jenis pekerjaan dan kebutuhan Anda.",
  },
  {
    num: "02",
    title: "Jelaskan detailnya",
    description: "Sertakan referensi, ukuran, format, dan tenggat waktu yang diinginkan.",
  },
  {
    num: "03",
    title: "Sepakati cakupan",
    description: "Kami bantu tentukan cakupan pekerjaan dan estimasi waktunya bersama Anda.",
  },
  {
    num: "04",
    title: "Kerjakan & revisi",
    description: "Hasil disiapkan, lalu disempurnakan mengikuti masukan yang Anda berikan.",
  },
  {
    num: "05",
    title: "File dikirim",
    description: "File final diserahkan melalui kanal komunikasi yang sudah disepakati.",
  },
];

export const homeBenefits: Feature[] = [
  {
    title: "Berbagai layanan",
    description: "Lima kategori kebutuhan yang sering muncul, dari tugas sampai project kreatif.",
  },
  {
    title: "Sesuai kebutuhan",
    description: "Cakupan dan estimasi dibicarakan dulu, jadi tidak ada janji yang mengambang.",
  },
  {
    title: "Komunikasi mudah",
    description: "Semua proses bisa dilakukan online lewat WhatsApp atau Instagram.",
  },
];
