# LokerSumbarHub

LokerSumbarHub adalah **website utama untuk portal karier dan lowongan kerja Sumatera Barat**. Aplikasi ini berdiri sendiri di folder `WEB LOKER SUMBAR`; aplikasi KawanNugas dan bot Telegram di folder lain bukan bagian dari situs ini.

**Batas integrasi:** aplikasi ini tidak memakai token, webhook, notifikasi, atau dashboard bot Telegram. Bot TugasKawan/KawanNugas tetap dikelola terpisah oleh penanggung jawab bot. Jangan memasukkan kredensial bot ke `.env.local` LokerSumbarHub atau mengarahkan konfigurasi bot ke domain LokerSumbarHub.

Portal informasi dan pencarian lowongan kerja untuk seluruh kabupaten dan kota di Sumatera Barat. Dibangun dengan **Next.js 15 (App Router)**, **React 19**, **TypeScript**, dan **Tailwind CSS**, dengan penyimpanan data JSON lokal yang ringan sehingga bisa langsung dijalankan tanpa database eksternal.

---

## Daftar Isi

1. [Fitur Utama](#fitur-utama)
2. [Teknologi](#teknologi)
3. [Instalasi Cepat](#instalasi-cepat)
4. [Akun Demo](#akun-demo)
5. [Variabel Lingkungan](#variabel-lingkungan)
6. [Penyimpanan Data (Ringan)](#penyimpanan-data-ringan)
7. [Impor & Ekspor Lowongan (Excel/CSV)](#impor--ekspor-lowongan-excelcsv)
8. [PWA & Mode Offline](#pwa--mode-offline)
9. [Struktur Proyek](#struktur-proyek)
10. [Skrip NPM](#skrip-npm)
11. [Alur Peran Pengguna](#alur-peran-pengguna)
12. [Keamanan & Moderasi](#keamanan--moderasi)
13. [Deploy ke Produksi](#deploy-ke-produksi)
14. [Troubleshooting](#troubleshooting)

---

## Fitur Utama

### Umum / Publik
- Beranda dengan statistik langsung, kategori populer, lowongan terbaru dan unggulan, direktori perusahaan, serta artikel karier.
- Pencarian lowongan dengan filter lengkap: kata kunci, kabupaten/kota (19 wilayah), kategori, jenis pekerjaan, pendidikan, pengalaman, rentang gaji, sistem kerja, dan tanggal diposting.
- Urutan hasil: terbaru, relevansi, gaji tertinggi, deadline terdekat + paginasi.
- Halaman detail lowongan dengan data terstruktur (JSON-LD), lowongan serupa, peringatan anti-penipuan, simpan lowongan, bagikan tautan, lapor lowongan, dan lamar langsung (atau diarahkan ke situs perusahaan untuk lowongan eksternal).
- Direktori halaman kategori (`/kategori/[slug]`), lokasi (`/lokasi/[slug]`), dan perusahaan (`/perusahaan/[slug]`).
- Artikel karier dengan filter kategori dan pencarian.
- Halaman statis: Tentang Kami, Kebijakan Privasi, Syarat & Ketentuan, Disclaimer, Lapor Lowongan.
- SEO: metadata per halaman, Open Graph, `robots.txt`, `sitemap.xml`.
- Mode perawatan (maintenance) yang bisa diaktifkan admin dari pengaturan website.

### Pencari Kerja
- Registrasi & login dengan sesi cookie aman (HttpOnly, SameSite=Lax), verifikasi email, lupa/reset kata sandi.
- Dashboard dengan kelengkapan profil, statistik lamaran, rekomendasi lowongan berbasis preferensi & skill.
- Profil lengkap: data pribadi, headline, ringkasan, keterampilan, sertifikasi, pendidikan, pengalaman kerja.
- Manajemen CV PDF (maks. 5 MB) dengan pratinjau dan unduh, plus **CV Builder** yang bisa dicetak/simpan PDF.
- Simpan lowongan, kirim lamaran dengan surat pengantar, pantau status lamaran (`Terkirim → Ditinjau → Dalam Seleksi → Wawancara → Diterima/Ditolak`), dan notifikasi.
- Ubah kata sandi.

### Perusahaan
- Registrasi akun perusahaan dan pengelolaan profil perusahaan (termasuk pilihan lokasi resmi 19 kabupaten/kota).
- Pengajuan verifikasi perusahaan (nomor izin usaha/NIB, NPWP, catatan).
- Buat, sunting, simpan draf, ajukan moderasi, tutup, dan ajukan ulang lowongan.
- **Impor lowongan massal dari Excel/CSV** dan **ekspor lowongan ke CSV**.
- Kelola kandidat & lamaran: ubah status seleksi, beri catatan untuk kandidat (notifikasi otomatis terkirim).
- Notifikasi dan pengaturan akun.

### Administrator
- Dashboard ringkasan platform.
- Kelola pengguna (ubah peran, tangguhkan/aktifkan). Promosi ke peran perusahaan otomatis menyiapkan profil perusahaan.
- Verifikasi/tolak/minta dokumen/tangguhkan perusahaan.
- Moderasi lowongan: setujui, minta revisi, tolak, tangguhkan, hapus, jadikan unggulan.
- Kelola laporan lowongan (tinjau, selesaikan, tolak).
- Kelola artikel karier (draf, terbit, terjadwal).
- Pengaturan website: identitas, konten beranda, banner demo, mode perawatan.
- Audit log seluruh tindakan admin.

### Teknis
- Validasi input dengan **Zod** di semua endpoint API.
- Rate limiting sederhana untuk login, registrasi, lamaran, laporan, impor, dll.
- Penanganan error API terpusat dan pesan error berbahasa Indonesia.
- **PWA**: dapat dipasang di perangkat (installable), ikon, manifest, service worker, dan halaman offline.
- Desain responsif, aksesibel (skip link, label ARIA, fokus terlihat), skeleton loading, toast, modal.

---

## Teknologi

| Bagian | Teknologi |
| --- | --- |
| Framework | Next.js 15 (App Router), React 19 |
| Bahasa | TypeScript 5 |
| Styling | Tailwind CSS 3 |
| Ikon | lucide-react |
| Validasi | Zod |
| Penyimpanan | JSON lokal (`data/db.json`) + berkas CV di `data/resumes/` |
| Autentikasi | Cookie sesi bertanda tangan HMAC + hash kata sandi `scrypt` |
| PWA | Web App Manifest + Service Worker |

---

## Instalasi Cepat

Prasyarat: **Node.js 18.18+** (disarankan 20 LTS) dan npm.

```bash
# 1. Instal dependensi
npm install

# 2. Siapkan variabel lingkungan
cp .env.example .env.local
# lalu ubah SESSION_SECRET menjadi string acak panjang

# 3. Jalankan mode pengembangan
npm run dev
```

Buka <http://localhost:3000>. Database demo (`data/db.json`) dibuat otomatis saat pertama kali berjalan.

Build produksi:

```bash
npm run build
npm run start
```

Pemeriksaan kualitas:

```bash
npm run typecheck   # cek tipe TypeScript
npm run lint        # cek aturan ESLint
```

---

## Akun Demo

Data contoh sudah tersedia otomatis saat pertama kali dijalankan:

| Peran | Email | Kata sandi |
| --- | --- | --- |
| Admin | `admin@demo.id` | `Admin1234!` |
| Pencari Kerja | `pencari@demo.id` | `Demo1234!` |
| Perusahaan | `perusahaan@demo.id` | `Demo1234!` |

Tombol isi otomatis tersedia di halaman `/login`. Semua lowongan contoh diberi label **Data Demo**.

> Untuk mereset data demo: hentikan server, hapus `data/db.json` (dan isi `data/resumes/` bila perlu), lalu jalankan ulang server.

---

## Variabel Lingkungan

Lihat `.env.example`. Variabel penting:

| Nama | Wajib | Keterangan |
| --- | --- | --- |
| `NEXT_PUBLIC_SITE_URL` | Tidak | URL publik aplikasi untuk metadata, sitemap, dan cookie `secure` di produksi. |
| `SESSION_SECRET` | Disarankan | Rahasia penandatanganan cookie sesi. Ganti di produksi (min. 32 karakter acak). |
| `DATA_MODE` | Tidak | Saat ini `local` (JSON lokal). |
| `NEXT_PUBLIC_SUPABASE_*`, `SUPABASE_SERVICE_ROLE_KEY` | Tidak | Opsional untuk integrasi Supabase di masa depan. |

---

## Penyimpanan Data (Ringan)

Aplikasi sengaja memakai penyimpanan berkas yang sederhana agar tidak memberatkan:

- **`data/db.json`** — seluruh data aplikasi (pengguna, lowongan, lamaran, artikel, dll) dalam satu berkas JSON. Ditulis secara atomik (file sementara lalu `rename`) dan antrean tulis berurutan agar tidak korup.
- **`data/resumes/`** — berkas PDF CV disimpan terpisah dari `db.json`. Database hanya menyimpan metadata dan nama berkas. Berkas lama yang terlanjur tersimpan sebagai data URL di dalam JSON akan otomatis dipindahkan ke folder ini saat aplikasi dimuat.
- Direktori `data/` tidak dimasukkan ke git (lihat `.gitignore`), kecuali kode sumbernya.

**Tips agar tetap ringan:**
- Jangan menghapus folder `data/resumes/` saat `db.json` masih berisi metadata CV.
- Cadangkan `data/` secara berkala (cukup salin seluruh folder).
- Untuk dataset besar di produksi, arsitektur `src/lib/db.ts` mudah diganti ke database eksternal (Supabase/Postgres) tanpa mengubah komponen UI.

---

## Impor & Ekspor Lowongan (Excel/CSV)

Fitur ini tersedia di **Dashboard Perusahaan → Lowongan Saya** (dan ekspor juga di **Admin → Semua Lowongan**).

### Cara impor
1. Buka **Lowongan Saya → Impor Excel/CSV**.
2. Unduh **Template CSV**.
3. Isi data di Excel/Google Sheets. Kolom yang tersedia:

| Kolom | Keterangan |
| --- | --- |
| `judul` | Judul lowongan (min. 5 karakter) |
| `kategori` | Nama kategori (mis. `Administrasi`) |
| `lokasi` | Nama kabupaten/kota (mis. `Kota Padang`) |
| `jenis_pekerjaan` | `Full Time`, `Part Time`, `Freelance`, `Contract`, `Internship` |
| `sistem_kerja` | `on-site`, `remote`, atau `hybrid` |
| `pendidikan` | `SMA/SMK`, `D1`–`S3`, `Semua jenjang` |
| `pengalaman_min` | Angka tahun (0–40) |
| `gaji_min`, `gaji_max` | Angka rupiah (opsional) |
| `deskripsi` | Minimal 30 karakter |
| `tanggung_jawab`, `persyaratan` | Pisahkan beberapa nilai dengan `|` |
| `keterampilan`, `benefit` | Pisahkan beberapa nilai dengan `|` |
| `jadwal_kerja` | Contoh: `Senin-Jumat, 08.00-17.00 WIB` |
| `batas_pendaftaran` | Format `YYYY-MM-DD` (harus di masa depan) |
| `metode_pendaftaran` | `platform` atau `external` |
| `url_pendaftaran` | Wajib bila metode `external` |

4. Simpan sebagai **CSV UTF-8**.
5. Unggah. Lowongan valid langsung masuk **antrean moderasi admin**; baris bermasalah ditampilkan per nomor baris beserta alasannya.

Ketentuan: maksimal 200 baris per impor, ukuran berkas maks. 2 MB, pemisah kolom koma/titik koma/tab didukung otomatis.

### Ekspor
Klik **Ekspor CSV** untuk mengunduh data lowongan (format kolom sama dengan impor + `id` dan `status`). Berkas CSV dapat langsung dibuka di Excel.

---

## PWA & Mode Offline

- Manifest: `/manifest.webmanifest` (disediakan oleh `src/app/manifest.ts`).
- Service worker: `public/sw.js`, didaftarkan otomatis di produksi melalui `src/components/pwa-register.tsx`.
- Halaman offline: `/offline.html`.
- Ikon: `public/icons/icon-192.png`, `icon-512.png`, `icon-maskable-512.png`, `apple-touch-icon.png`.
- API dan halaman dashboard tidak di-cache.

**Menguji PWA:** jalankan `npm run build && npm run start`, buka di Chrome/Edge, lalu gunakan menu *Install App* atau Lighthouse bagian PWA. Service worker tidak aktif di mode pengembangan.

Untuk membuat ulang ikon (Windows PowerShell):

```powershell
powershell.exe -NoProfile -ExecutionPolicy Bypass -File scripts/generate-icons.ps1
```

---

## Struktur Proyek

```text
src/
├─ app/
│  ├─ api/                 # Endpoint REST (auth, jobs, applications, admin, dll)
│  ├─ admin/               # Panel administrator
│  ├─ dashboard/           # Dashboard pencari kerja
│  ├─ employer/            # Dashboard perusahaan
│  ├─ lowongan/            # Daftar & detail lowongan
│  ├─ perusahaan/          # Direktori & profil perusahaan
│  ├─ artikel/             # Artikel karier
│  ├─ kategori/, lokasi/   # Halaman kategori & wilayah
│  ├─ informasi/           # Halaman legal
│  ├─ login, register, ... # Halaman autentikasi
│  ├─ manifest.ts          # Manifest PWA
│  ├─ robots.ts, sitemap.ts
│  ├─ error.tsx, loading.tsx, not-found.tsx
│  └─ layout.tsx, page.tsx, globals.css
├─ components/
│  ├─ layout/              # Navbar, footer, site shell, banner demo
│  ├─ jobs/                # JobCard, JobBrowser, JobFilterPanel, JobSearchBar, aksi detail
│  ├─ dashboard/           # Komponen bersama ketiga dashboard
│  ├─ articles/, forms/, auth/, ui/, brand/, illustrations/
├─ lib/
│  ├─ api.ts               # Helper respons API, rate limit, error
│  ├─ auth.ts, auth-crypto.ts
│  ├─ db.ts                # Loader/mutasi JSON + migrasi CV
│  ├─ resume-storage.ts    # Penyimpanan berkas CV di disk
│  ├─ queries.ts           # Query lowongan, statistik, artikel
│  ├─ csv.ts, job-csv.ts   # Parser/penulis CSV dan pemetaan kolom lowongan
│  ├─ job-filters.ts       # Tipe & helper filter lowongan
│  ├─ validations.ts       # Skema Zod
│  ├─ constants.ts, types.ts, utils.ts, seed.ts, supabase.ts
public/
├─ sw.js, offline.html
├─ icons/                  # Ikon PWA
└─ logo.svg, og-image.svg
data/                      # Dibuat saat runtime (tidak di-commit)
scripts/generate-icons.ps1
supabase/schema.sql        # Skema referensi bila ingin memakai Supabase
```

---

## Skrip NPM

| Perintah | Fungsi |
| --- | --- |
| `npm run dev` | Jalankan server pengembangan |
| `npm run build` | Build produksi |
| `npm run start` | Jalankan hasil build produksi |
| `npm run lint` | Cek ESLint |
| `npm run typecheck` | Cek tipe TypeScript (`tsc --noEmit`) |

---

## Alur Peran Pengguna

1. **Pencari kerja** membuat akun → melengkapi profil & CV → mencari lowongan → melamar → memantau status di dashboard.
2. **Perusahaan** mendaftar → melengkapi profil → mengajukan verifikasi (opsional, dicari pelamar) → membuat/impor lowongan → lowongan masuk moderasi admin → mengelola kandidat.
3. **Admin** memverifikasi perusahaan → menyetujui/menolak/merevisi lowongan → menangani laporan → mengelola pengguna, artikel, dan pengaturan situs.

---

## Keamanan & Moderasi

- Kata sandi di-hash dengan `scrypt` (lihat `src/lib/auth-crypto.ts`).
- Sesi disimpan di cookie `HttpOnly`; di produksi cookie diberi flag `Secure` bila URL situs memakai `https://`.
- Otorisasi berbasis peran diperiksa di setiap halaman (server component) dan setiap endpoint API.
- Perusahaan hanya dapat mengakses lowongan/kandidat miliknya; CV hanya dapat diakses pemiliknya atau perusahaan yang menerima lamarannya (admin dapat mengakses).
- Endpoint publik dilindungi rate limit.
- Semua tindakan admin dicatat di audit log.
- Setiap lowongan baru melewati proses moderasi sebelum tayang.

---

## Deployment dan kesiapan produksi

Website LokerSumbarHub adalah aplikasi terpisah di `WEB LOKER SUMBAR`. Untuk deployment dari repositori ini, atur **Root Directory** platform hosting ke folder tersebut; jangan deploy root repositori dengan asumsi root itu aplikasi loker (root saat ini adalah aplikasi KawanNugas).

**Jangan gunakan penyimpanan JSON lokal ini sebagai penyimpanan data produksi pada hosting serverless.** `data/db.json` dan `data/resumes/` membutuhkan filesystem persisten dan satu instance aplikasi. Filesystem serverless dapat hilang atau berbeda antar-instance, sehingga akun, lamaran, CV, dan perubahan admin berisiko tidak tersimpan konsisten. Untuk produksi, gunakan server dengan volume persisten yang dicadangkan atau selesaikan migrasi `src/lib/db.ts` dan penyimpanan CV ke database/object storage terkelola sebelum menerima data nyata. `supabase/schema.sql` saat ini hanya referensi skema dan bukan integrasi aktif.

Sebelum menerima pengguna nyata:
1. Tetapkan domain LokerSumbarHub di `NEXT_PUBLIC_SITE_URL` dan buat `SESSION_SECRET` acak minimal 32 karakter.
2. Jangan memublikasikan instance yang masih memakai akun/demo data bawaan. Hapus atau ganti kredensial demo dan data contoh, lalu siapkan akun admin privat.
3. Siapkan penyimpanan produksi persisten, HTTPS, backup dan pemulihan data; uji registrasi, lamaran, akses CV, moderasi, serta pemulihan backup.
4. Jalankan `npm run typecheck`, `npm run lint`, dan `npm run build` sebelum deploy.

Deploy preview boleh dipakai untuk meninjau tampilan, tetapi bukan untuk menyimpan data pengguna nyata sampai penyimpanan persisten siap.

### VPS / Server Node.js
```bash
npm ci
npm run build
SESSION_SECRET=... NEXT_PUBLIC_SITE_URL=https://domainanda.id npm run start
```
Pastikan folder `data/` memiliki izin tulis dan ikut dicadangkan. Jalankan di belakang reverse proxy (Nginx/Caddy) dengan HTTPS agar PWA dan cookie aman berfungsi optimal.

---

## Troubleshooting

| Masalah | Solusi |
| --- | --- |
| Data tidak muncul / ingin mulai dari awal | Hentikan server, hapus `data/db.json` dan isi `data/resumes/`, jalankan ulang. |
| Login gagal setelah `SESSION_SECRET` diubah | Cookie lama tidak valid. Hapus cookie situs di browser lalu masuk kembali. |
| CV tidak bisa dipratinjau | Pastikan berkas ada di `data/resumes/` dan tidak dihapus manual. |
| PWA tidak muncul tombol Install | Pastikan berjalan di `npm run start` (produksi) dan situs diakses lewat `localhost` atau HTTPS. |
| Impor CSV gagal terbaca | Pastikan baris pertama adalah judul kolom, simpan sebagai CSV UTF-8, dan gunakan template resmi. |
| Tombol import menolak `.xlsx` | Simpan ulang berkas Excel sebagai **CSV UTF-8** (fitur ini sengaja tanpa pustaka berat). |

---

© LokerSumbarHub — Temukan Peluang, Bangun Karier.
