"use client";

import { useState } from "react";
import { BookOpen, CheckCircle2, Lightbulb, Sparkles } from "lucide-react";
import { Modal } from "@/components/ui/modal";

type ToolId = "letter" | "cv" | "interview" | "salary" | "tracker";

type Guide = {
  title: string;
  steps: string[];
  tips: string[];
  example?: string;
};

const guides: Record<ToolId, Guide> = {
  letter: {
    title: "Panduan lengkap Surat Lamaran",
    steps: [
      "Isi data diri: nama, posisi, email, telepon, kota, dan tautan (opsional).",
      "Isi tujuan lamaran: perusahaan, penerima, alamat, sumber lowongan, tanggal, dan kota penandatanganan.",
      "Isi kekuatan/pengalaman, keahlian, pencapaian, pendidikan, dan alasan tertarik.",
      "Pilih lampiran yang benar-benar Anda kirim.",
      "Pilih format: Formal lengkap, Ringkas/ATS, atau English professional.",
      "Klik \"Buat surat lamaran\", baca hasilnya, lalu edit langsung di kotak hasil bila perlu.",
      "Unduh sebagai PDF atau Word. Nama file dibuat otomatis dari posisi dan perusahaan.",
    ],
    tips: [
      "Sebut posisi, nama perusahaan, dan penerima dengan tepat.",
      "Tulis 1-2 pengalaman paling dekat dengan kebutuhan posisi.",
      "Sertakan angka hasil kerja bila ada (misalnya jumlah pelanggan atau persentase).",
      "Sebutkan lampiran yang benar-benar Anda kirim.",
      "Periksa ejaan dan nama perusahaan sebelum mengunduh.",
    ],
    example:
      "Contoh kekuatan: \"pengalaman magang administrasi 6 bulan, mengelola arsip, dan pelayanan pelanggan\". Contoh pencapaian: \"menekan waktu rekap laporan dari 3 jam menjadi 1 jam\".",
  },
  cv: {
    title: "Panduan lengkap Cek CV",
    steps: [
      "Pilih posisi target agar kata kunci yang diperiksa sesuai.",
      "Tempel teks CV Anda (atau ketik ringkasannya) di kotak yang tersedia.",
      "Jalankan pemeriksaan untuk melihat skor dan daftar temuan.",
      "Perbaiki bagian yang kurang: kontak, ringkasan, pengalaman, pencapaian, pendidikan, dan keahlian.",
      "Tambahkan kata kunci posisi yang relevan.",
      "Unduh laporan PDF/Word untuk dibaca ulang atau dibagikan.",
    ],
    tips: [
      "Gunakan format sederhana agar mudah dibaca sistem ATS.",
      "Cantumkan pencapaian dengan angka, bukan hanya tugas.",
      "Sesuaikan kata kunci dengan deskripsi lowongan.",
      "Hindari tabel rumit dan kolom ganda pada CV.",
    ],
    example:
      "Contoh baris pencapaian: \"Meningkatkan penjualan 18% dalam 6 bulan dengan strategi follow-up pelanggan.\"",
  },
  interview: {
    title: "Panduan lengkap Latihan Interview",
    steps: [
      "Pilih posisi dan kategori pertanyaan (umum, teknis, perilaku).",
      "Baca pertanyaan, lalu tulis jawaban Anda di kotak yang tersedia.",
      "Gunakan struktur STAR: Situasi, Tugas, Aksi, Hasil.",
      "Simpan jawaban dan ulangi untuk pertanyaan lain.",
      "Baca panduan dan contoh jawaban bila tersedia.",
      "Unduh daftar pertanyaan dan jawaban Anda sebagai PDF/Word.",
    ],
    tips: [
      "Jawaban ideal 1-2 menit saat diucapkan.",
      "Gunakan contoh nyata dari pengalaman Anda.",
      "Hindari jawaban umum; sebutkan hasil yang terukur.",
      "Latih juga pertanyaan tentang kelemahan dan gaji.",
    ],
    example:
      "Contoh STAR: \"Di toko X, penjualan turun 10% (S). Saya ditugaskan menaikkan penjualan (T). Saya membuat promo bundling dan follow-up (A). Penjualan naik 15% dalam 2 bulan (R).\"",
  },
  salary: {
    title: "Panduan lengkap Target Gaji",
    steps: [
      "Isi gaji pokok, tunjangan, dan potongan yang berlaku.",
      "Isi estimasi BPJS (kesehatan dan ketenagakerjaan) sesuai cap.",
      "Isi PPh 21 dan PTKP yang sesuai status Anda.",
      "Isi kebutuhan bulanan dan target tabungan.",
      "Lihat estimasi gaji bersih dan saran alokasi.",
      "Unduh rencana sebagai PDF/Word.",
    ],
    tips: [
      "Pastikan cap BPJS (maksimal penghasilan yang dikenai iuran) sesuai aturan terbaru.",
      "Pilih status PTKP yang tepat (TK/0, K/0, K/1, dst.).",
      "Sisihkan dana darurat minimal 3-6 bulan pengeluaran.",
      "Bandingkan gaji bersih, bukan gaji kotor, saat menilai tawaran.",
    ],
    example:
      "Contoh: gaji pokok 6.000.000 + tunjangan 1.000.000, BPJS 1%+1%+2% dengan cap, PPh 21 progresif, lalu hitung sisa untuk kebutuhan dan tabungan.",
  },
  tracker: {
    title: "Panduan lengkap Tracker Lamaran",
    steps: [
      "Tambah lamaran baru dengan perusahaan, posisi, tanggal, dan status.",
      "Isi kontak, sumber lowongan, dan tanggal tindak lanjut (opsional).",
      "Gunakan filter dan pencarian untuk menemukan lamaran tertentu.",
      "Perbarui status saat ada progres (dikirim, interview, diterima, ditolak).",
      "Catat catatan singkat untuk setiap lamaran.",
      "Ekspor data ke CSV, PDF, atau Word kapan saja.",
    ],
    tips: [
      "Catat tanggal tindak lanjut agar tidak melewatkan follow-up.",
      "Gunakan status yang konsisten agar mudah dipantau.",
      "Simpan data di perangkat ini; ekspor berkala sebagai cadangan.",
    ],
    example:
      "Contoh status: \"Terkirim\" -> \"Interview HR\" -> \"Interview user\" -> \"Diterima/Ditolak\".",
  },
};

const titles: Record<ToolId, string> = {
  letter: "Surat Lamaran",
  cv: "Cek CV",
  interview: "Latihan Interview",
  salary: "Target Gaji",
  tracker: "Tracker Lamaran",
};

export function ToolGuide({ tool }: { tool: ToolId }) {
  const [open, setOpen] = useState(false);
  const guide = guides[tool];

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="inline-flex items-center gap-2 rounded-lg border border-line bg-white px-3 py-2 text-xs font-semibold text-brand-primary hover:bg-brand-soft"
      >
        <BookOpen className="h-3.5 w-3.5" /> Lihat panduan lengkap
      </button>
      <Modal open={open} onClose={() => setOpen(false)} title={guide.title} description={`Panduan langkah demi langkah untuk ${titles[tool]}.`}>
        <div className="space-y-5">
          <div>
            <h3 className="flex items-center gap-2 text-sm font-bold text-brand-navy">
              <Sparkles className="h-4 w-4 text-brand-orange" /> Langkah penggunaan
            </h3>
            <ol className="mt-2 list-decimal space-y-1.5 pl-5 text-sm leading-relaxed text-ink-secondary">
              {guide.steps.map((step) => (
                <li key={step}>{step}</li>
              ))}
            </ol>
          </div>
          <div>
            <h3 className="flex items-center gap-2 text-sm font-bold text-brand-navy">
              <Lightbulb className="h-4 w-4 text-brand-orange" /> Tips agar hasil lebih baik
            </h3>
            <ul className="mt-2 space-y-1.5 text-sm leading-relaxed text-ink-secondary">
              {guide.tips.map((tip) => (
                <li key={tip} className="flex gap-2">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-brand-primary" />
                  <span>{tip}</span>
                </li>
              ))}
            </ul>
          </div>
          {guide.example && (
            <div className="rounded-xl bg-surface-soft p-4 text-sm leading-relaxed text-ink-secondary">
              <p className="font-semibold text-brand-navy">Contoh</p>
              <p className="mt-1">{guide.example}</p>
            </div>
          )}
        </div>
      </Modal>
    </>
  );
}
