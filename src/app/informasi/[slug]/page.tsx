import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { SiteShell } from "@/components/layout/site-shell";
import { pageMetadata } from "@/lib/seo";

const legalPages: Record<string, { title: string; updated: string; sections: Array<{ heading: string; body: string }> }> = {
  "kebijakan-privasi": {
    title: "Kebijakan Privasi",
    updated: "1 Januari 2026",
    sections: [
      { heading: "Data yang Kami Kumpulkan", body: "Kami mengumpulkan informasi yang Anda berikan saat mendaftar, mengisi profil, mengunggah CV, mengirim lamaran, atau memasang lowongan, seperti nama, alamat email, nomor telepon, pendidikan, pengalaman, dan dokumen pendukung." },
      { heading: "Penggunaan Data", body: "Data digunakan untuk menyediakan layanan pencarian kerja, memproses lamaran, mengirim notifikasi relevan, melakukan verifikasi dan moderasi, serta meningkatkan kualitas platform." },
      { heading: "Berbagi Data", body: "Data lamaran dan CV hanya ditampilkan kepada perusahaan yang dituju dan administrator berwenang. Kami tidak menjual data pribadi Anda kepada pihak ketiga." },
      { heading: "Keamanan", body: "Kami menerapkan kata sandi terenkripsi, sesi aman, pembatasan akses berbasis peran, serta pencatatan aktivitas administrator untuk melindungi akun Anda." },
      { heading: "Hak Anda", body: "Anda dapat memperbarui profil, menghapus CV, mengubah kata sandi, atau mengajukan permintaan penonaktifan akun melalui pengaturan atau dengan menghubungi kami." },
    ],
  },
  "syarat-dan-ketentuan": {
    title: "Syarat dan Ketentuan",
    updated: "1 Januari 2026",
    sections: [
      { heading: "Ketentuan Umum", body: "Dengan menggunakan LokerSumbarHub, Anda menyetujui syarat ini dan berjanji memberikan data yang benar, tidak menipu, serta tidak menggunakan layanan untuk tujuan melanggar hukum." },
      { heading: "Akun Pencari Kerja", body: "Pencari kerja bertanggung jawab atas kerahasiaan kata sandi dan kebenaran informasi profil serta CV yang dikirimkan kepada perusahaan." },
      { heading: "Akun Perusahaan", body: "Perusahaan wajib memberikan identitas dan informasi usaha yang sah. Status terverifikasi hanya diberikan setelah pemeriksaan oleh administrator dan tidak dapat diberikan sendiri oleh perusahaan." },
      { heading: "Moderasi Lowongan", body: "Setiap lowongan dapat ditolak, diminta revisi, ditangguhkan, atau dihapus apabila melanggar ketentuan, mengandung informasi menyesatkan, atau tidak dapat diverifikasi." },
      { heading: "Larangan Biaya Rekrutmen", body: "Dilarang meminta biaya pendaftaran, biaya tes, atau imbalan tidak sah kepada pencari kerja. Laporkan pelanggaran melalui fitur Lapor Lowongan." },
    ],
  },
  disclaimer: {
    title: "Disclaimer",
    updated: "1 Januari 2026",
    sections: [
      { heading: "Informasi Lowongan", body: "LokerSumbarHub menyediakan platform informasi dan tidak menjadi pihak dalam perjanjian kerja antara pencari kerja dan perusahaan. Kami berupaya melakukan moderasi, namun pengguna tetap disarankan melakukan pengecekan mandiri." },
      { heading: "Status Data Demo", body: "Ketika banner demo ditampilkan, seluruh data perusahaan, lowongan, dan angka statistik merupakan data contoh untuk pengujian dan bukan penawaran kerja sungguhan." },
      { heading: "Peringatan Keamanan", body: "Jangan pernah membayar biaya pendaftaran atau rekrutmen kepada pihak yang tidak dapat diverifikasi. Jangan memberikan dokumen sensitif sebelum identitas perusahaan jelas." },
      { heading: "Batasan Tanggung Jawab", body: "Kami tidak bertanggung jawab atas kerugian yang timbul dari komunikasi atau transaksi di luar platform, maupun dari informasi yang diberikan pihak ketiga." },
    ],
  },
};

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const page = legalPages[slug];
  if (!page) return pageMetadata({ title: "Informasi tidak ditemukan", description: "Halaman informasi tidak ditemukan.", path: `/informasi/${slug}`, noIndex: true });
  return pageMetadata({
    path: `/informasi/${slug}`,
    title: page.title,
    description: `${page.title} SUMBARHUB / LokerSumbarHub. Terakhir diperbarui ${page.updated}.`,
  });
}

export default async function LegalPage({ params }: Props) {
  const { slug } = await params;
  const page = legalPages[slug];
  if (!page) notFound();

  return (
    <SiteShell>
      <div className="border-b border-line bg-brand-pale py-10">
        <div className="container-main max-w-4xl">
          <h1 className="font-heading text-3xl font-extrabold text-brand-navy">{page.title}</h1>
          <p className="mt-2 text-xs text-ink-secondary">Terakhir diperbarui: {page.updated}</p>
        </div>
      </div>
      <div className="container-main max-w-4xl py-10">
        <div className="card-base space-y-7 p-6 sm:p-10">
          {page.sections.map((section) => (
            <section key={section.heading}>
              <h2 className="font-heading text-lg font-bold text-brand-navy">{section.heading}</h2>
              <p className="mt-2 text-sm leading-relaxed text-ink-secondary">{section.body}</p>
            </section>
          ))}
        </div>
      </div>
    </SiteShell>
  );
}
