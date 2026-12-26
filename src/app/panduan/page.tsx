import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  BriefcaseBusiness,
  Building2,
  FileText,
  GraduationCap,
  ShieldCheck,
} from "lucide-react";
import { SiteShell } from "@/components/layout/site-shell";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  path: "/panduan",
  title: "Panduan Pengguna SUMBARHUB",
  description:
    "Panduan langkah demi langkah menggunakan LokerSumbarHub, CV Builder, layanan perusahaan, dan TugasKawan.",
});

const contents = [
  { href: "#mulai", label: "Mulai di SUMBARHUB" },
  { href: "#pencari-kerja", label: "Mencari dan melamar kerja" },
  { href: "#cv", label: "Membuat CV" },
  { href: "#perusahaan", label: "Untuk perusahaan" },
  { href: "#tugaskawan", label: "Menggunakan TugasKawan" },
  { href: "#aman", label: "Tetap aman" },
];

export default function GuidePage() {
  return (
    <SiteShell>
      <div className="border-b border-line bg-brand-pale">
        <div className="container-main py-10 sm:py-14">
          <p className="text-sm font-semibold text-brand-primary">Panduan pengguna</p>
          <h1 className="mt-2 max-w-3xl font-heading text-3xl font-extrabold leading-tight text-brand-navy sm:text-4xl">
            Mulai menggunakan SUMBARHUB
          </h1>
          <p className="mt-3 max-w-3xl text-base leading-relaxed text-ink-secondary">
            Ikuti bagian yang sesuai kebutuhan Anda. LokerSumbarHub membantu pencarian kerja, sedangkan TugasKawan menyediakan konsultasi akademik dan layanan kreatif.
          </p>
          <nav aria-label="Isi panduan" className="mt-6">
            <ul className="flex flex-wrap gap-2">
              {contents.map((item) => (
                <li key={item.href}>
                  <a
                    href={item.href}
                    className="inline-flex min-h-11 items-center rounded-lg border border-line bg-white px-3.5 py-2 text-sm font-semibold text-brand-navy transition-colors hover:border-brand-primary hover:text-brand-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-primary"
                  >
                    {item.label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
        </div>
      </div>

      <div className="container-main grid gap-8 py-8 sm:py-10 lg:grid-cols-[minmax(0,1fr)_280px]">
        <div className="min-w-0 space-y-6">
          <section id="mulai" className="card-base scroll-mt-24 p-5 sm:p-7">
            <div className="flex items-start gap-3">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-brand-soft text-brand-primary">
                <ArrowRight className="h-5 w-5" aria-hidden="true" />
              </span>
              <div>
                <h2 className="font-heading text-xl font-bold text-brand-navy">1. Pilih layanan yang Anda perlukan</h2>
                <p className="mt-2 text-sm leading-relaxed text-ink-secondary">
                  Untuk melihat pekerjaan, pilih LokerSumbarHub. Untuk membicarakan kebutuhan akademik atau kreatif, pilih TugasKawan. Anda dapat membaca informasi publik tanpa masuk.
                </p>
                <div className="mt-4 flex flex-wrap gap-3">
                  <Link href="/lowongan" className="btn-primary min-h-11">
                    Cari lowongan <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </Link>
                  <Link href="/tugaskawan" className="btn-outline min-h-11">
                    Lihat layanan TugasKawan <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </Link>
                </div>
              </div>
            </div>
          </section>

          <section id="pencari-kerja" className="card-base scroll-mt-24 p-5 sm:p-7">
            <div className="flex items-start gap-3">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-brand-soft text-brand-primary">
                <BriefcaseBusiness className="h-5 w-5" aria-hidden="true" />
              </span>
              <div className="min-w-0">
                <h2 className="font-heading text-xl font-bold text-brand-navy">2. Mencari dan melamar pekerjaan</h2>
                <ol className="mt-4 list-decimal space-y-3 pl-5 text-sm leading-relaxed text-ink-secondary marker:font-bold marker:text-brand-primary">
                  <li>
                    Buka <Link href="/lowongan" className="font-semibold text-brand-primary underline underline-offset-2">Cari Lowongan</Link>. Masukkan kata kunci, lokasi, atau kategori; gunakan filter untuk mempersempit hasil.
                  </li>
                  <li>
                    Buka lowongan yang menarik. Periksa tugas, kualifikasi, jenis kerja, lokasi, gaji, cara melamar, dan batas pendaftaran sebelum menyiapkan berkas.
                  </li>
                  <li>
                    Jika lowongan menyediakan tombol lamaran eksternal, tombol itu akan membuka situs perusahaan. Periksa alamat situs dan persyaratannya sebelum mengirim data.
                  </li>
                  <li>
                    Lamaran melalui LokerSumbarHub memerlukan akun pencari kerja. Daftar di halaman <Link href="/register" className="font-semibold text-brand-primary underline underline-offset-2">Daftar Akun</Link> menggunakan nama lengkap, nomor HP aktif, dan ID Telegram; kode OTP akan dikirim melalui bot Telegram, tanpa kata sandi.
                  </li>
                </ol>
                <div className="mt-5 rounded-xl border border-brand-light bg-brand-pale p-4 text-sm leading-relaxed text-brand-navy">
                  Setelah akun terverifikasi, Anda dapat mengirim lamaran internal, menyimpan lowongan, dan mengelola dashboard. Jika lowongan memakai jalur eksternal, ikuti tautan resmi perusahaan. Jangan pernah membagikan kode OTP, kata sandi, atau data sensitif melalui kanal tidak resmi.
                </div>
                <p className="mt-4 text-sm leading-relaxed text-ink-secondary">
                  Tanda <strong>terverifikasi</strong> berarti profil perusahaan telah diperiksa oleh admin, bukan jaminan hasil rekrutmen. Label <strong>demo</strong> menunjukkan data contoh. Selalu cek tenggat dan identitas pemberi kerja.
                </p>
              </div>
            </div>
          </section>

          <section id="cv" className="card-base scroll-mt-24 p-5 sm:p-7">
            <div className="flex items-start gap-3">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-brand-soft text-brand-primary">
                <FileText className="h-5 w-5" aria-hidden="true" />
              </span>
              <div>
                <h2 className="font-heading text-xl font-bold text-brand-navy">3. Membuat CV tanpa akun</h2>
                <p className="mt-2 text-sm leading-relaxed text-ink-secondary">
                  CV Builder dapat digunakan tanpa masuk. Pilih template, isi informasi yang relevan, lalu periksa pratinjau sebelum menyimpan.
                </p>
                <ol className="mt-4 list-decimal space-y-2 pl-5 text-sm leading-relaxed text-ink-secondary marker:font-bold marker:text-brand-primary">
                  <li>Isi nama dan kontak yang ingin dicantumkan, lalu tambahkan pendidikan, pengalaman, keterampilan, dan proyek yang sesuai.</li>
                  <li>Gunakan “Cetak / Simpan PDF”, lalu pilih “Simpan sebagai PDF” pada dialog cetak browser.</li>
                  <li>Unduh draf JSON untuk cadangan atau buka draf tersebut kembali di perangkat yang sama maupun perangkat lain.</li>
                </ol>
                <p className="mt-4 text-sm leading-relaxed text-ink-secondary">
                  Draf otomatis tersimpan di browser/perangkat ini, bukan di akun. Simpan cadangan sebelum menghapus data browser. Pada perangkat bersama, unduh berkas Anda lalu gunakan tombol “Kosongkan” dan jangan tinggalkan CV tersimpan. Foto harus berupa gambar dengan ukuran maksimal 2 MB.
                </p>
                <Link href="/cv-builder" className="btn-outline mt-4 min-h-11">
                  Buka CV Builder <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              </div>
            </div>
          </section>

          <section id="perusahaan" className="card-base scroll-mt-24 p-5 sm:p-7">
            <div className="flex items-start gap-3">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-brand-soft text-brand-primary">
                <Building2 className="h-5 w-5" aria-hidden="true" />
              </span>
              <div>
                <h2 className="font-heading text-xl font-bold text-brand-navy">4. Informasi untuk perusahaan</h2>
                <p className="mt-2 text-sm leading-relaxed text-ink-secondary">
                  Pengunjung dapat melihat <Link href="/perusahaan" className="font-semibold text-brand-primary underline underline-offset-2">direktori perusahaan</Link> dan profil yang tersedia. Akun perusahaan dapat didaftarkan melalui <Link href="/register" className="font-semibold text-brand-primary underline underline-offset-2">Daftar Akun</Link> dengan memilih peran Perusahaan dan verifikasi OTP Telegram; setelah aktif, Anda dapat memasang lowongan dan mengelola kandidat di dashboard perusahaan.
                </p>
                <p className="mt-3 text-sm leading-relaxed text-ink-secondary">
                  Untuk akun yang sudah aktif, masuk melalui halaman <Link href="/login" className="font-semibold text-brand-primary underline underline-offset-2">Masuk</Link> dan gunakan dashboard perusahaan. Lengkapi profil, pastikan informasi lowongan jelas dan benar, lalu ikuti proses pemeriksaan sebelum lowongan ditayangkan.
                </p>
              </div>
            </div>
          </section>

          <section id="tugaskawan" className="card-base scroll-mt-24 p-5 sm:p-7">
            <div className="flex items-start gap-3">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-brand-soft text-brand-primary">
                <GraduationCap className="h-5 w-5" aria-hidden="true" />
              </span>
              <div>
                <h2 className="font-heading text-xl font-bold text-brand-navy">5. Memulai konsultasi di TugasKawan</h2>
                <ol className="mt-4 list-decimal space-y-2 pl-5 text-sm leading-relaxed text-ink-secondary marker:font-bold marker:text-brand-primary">
                  <li>Lihat kategori dan detail <Link href="/tugaskawan/layanan" className="font-semibold text-brand-primary underline underline-offset-2">layanan</Link> yang paling sesuai.</li>
                  <li>Isi form konsultasi dengan kebutuhan yang jelas: hasil yang diinginkan, format, referensi, bahan yang sudah tersedia, dan tenggat.</li>
                  <li>Kirim permintaan, lalu lanjutkan komunikasi melalui WhatsApp atau Instagram yang tersedia pada halaman TugasKawan. Sepakati ruang lingkup, estimasi, biaya, serta revisi sebelum pekerjaan dimulai.</li>
                  <li>Kirim hanya berkas yang diperlukan. Jangan kirim kata sandi akun, kode OTP, atau data pribadi yang tidak relevan.</li>
                </ol>
                <p className="mt-4 text-sm leading-relaxed text-ink-secondary">
                  Layanan akademik berfokus pada konsultasi, penyuntingan, desain, dan bantuan teknis. Pastikan hasil akhir tetap mencerminkan pemahaman dan tanggung jawab akademik Anda.
                </p>
                <Link href="/tugaskawan#konsultasi" className="btn-outline mt-4 min-h-11">
                  Buka form konsultasi <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              </div>
            </div>
          </section>

          <section id="aman" className="card-base scroll-mt-24 p-5 sm:p-7">
            <div className="flex items-start gap-3">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-brand-soft text-brand-primary">
                <ShieldCheck className="h-5 w-5" aria-hidden="true" />
              </span>
              <div>
                <h2 className="font-heading text-xl font-bold text-brand-navy">6. Jaga keamanan data dan transaksi</h2>
                <ul className="mt-4 list-disc space-y-2 pl-5 text-sm leading-relaxed text-ink-secondary marker:text-brand-primary">
                  <li>Jangan membayar biaya pendaftaran atau rekrutmen kepada pihak yang tidak dapat diverifikasi.</li>
                  <li>Periksa perusahaan, alamat situs, deskripsi kerja, dan tenggat. Jangan mengirim OTP, kata sandi, atau data perbankan untuk proses lamaran.</li>
                  <li>Jika menemukan lowongan mencurigakan, gunakan fitur lapor di halaman lowongan atau buka <Link href="/lapor" className="font-semibold text-brand-primary underline underline-offset-2">form laporan</Link>.</li>
                  <li>Baca <Link href="/informasi/kebijakan-privasi" className="font-semibold text-brand-primary underline underline-offset-2">Kebijakan Privasi</Link> dan <Link href="/informasi/disclaimer" className="font-semibold text-brand-primary underline underline-offset-2">Disclaimer</Link> sebelum mengirim informasi.</li>
                </ul>
                <p className="mt-4 text-sm leading-relaxed text-ink-secondary">
                  Jika halaman gagal dimuat, periksa koneksi internet lalu coba muat ulang. Formulir dan perubahan yang belum terkirim tidak dijamin tersimpan saat offline.
                </p>
              </div>
            </div>
          </section>
        </div>

        <aside className="h-fit space-y-4 lg:sticky lg:top-24">
          <div className="card-base p-4">
            <Image
              src="/images/sumbarhub/job-search-essentials-illustration.webp"
              alt="Perlengkapan penting untuk mencari pekerjaan"
              width={240}
              height={180}
              sizes="240px"
              className="mx-auto h-auto w-full max-w-[220px] object-contain"
            />
            <p className="mt-2 text-center text-sm font-semibold text-brand-navy">Siapkan langkah pencarian kerja</p>
          </div>
          <div className="card-base p-5">
            <h2 className="font-heading text-base font-bold text-brand-navy">Perlu bantuan?</h2>
            <p className="mt-2 text-sm leading-relaxed text-ink-secondary">
              Hubungi tim melalui halaman kontak jika menemukan kendala atau memiliki pertanyaan tentang layanan.
            </p>
            <Link href="/kontak" className="btn-outline mt-4 min-h-11 w-full">
              Hubungi kami <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
          <div className="rounded-xl border border-brand-light bg-brand-pale p-5">
            <h2 className="font-heading text-base font-bold text-brand-navy">Pendaftaran akun</h2>
            <p className="mt-2 text-sm leading-relaxed text-ink-secondary">
              Pendaftaran dibuka untuk Pencari Kerja, Perusahaan, PIC, dan Leader (Team Maintenance) dengan verifikasi kode OTP yang dikirim melalui bot Telegram.
            </p>
            <Link href="/register" className="btn-primary mt-4 min-h-11 w-full">
              Daftar Sekarang <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
        </aside>
      </div>
    </SiteShell>
  );
}
