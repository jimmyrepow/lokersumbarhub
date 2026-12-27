# SUMBARHUB — One Hub. Two Solutions.

**SUMBARHUB** adalah satu website, satu domain, dan satu sistem untuk dua layanan dengan identitas terpisah di Sumatera Barat:

| Produk | Fokus | Halaman | Media Sosial |
| --- | --- | --- | --- |
| **LokerSumbarHub** | Informasi karier & lowongan kerja | `/loker`, `/lowongan`, `/perusahaan`, `/artikel` | `@lokersumbarhub` |
| **TugasKawan by SUMBARHUB** | Pendampingan akademik, desain, olah data & layanan kreatif | `/tugaskawan`, `/tugaskawan/layanan`, `/tugaskawan/portfolio` | `@tugaskawan.id` |

Beranda `/` adalah gerbang ekosistem yang memperkenalkan kedua layanan. Identitas, navigasi, formulir, dashboard, kontak, dan notifikasi tidak dicampur: lamaran kerja tidak masuk ke pesanan TugasKawan, dan sebaliknya.

Struktur URL mengikuti direktori per layanan. Rute loker lama (`/lowongan`, `/perusahaan`, `/artikel`) tetap bekerja dan dipetakan lewat redirect permanen dari `/loker/lowongan`, `/loker/perusahaan`, `/loker/artikel`; rute TugasKawan mencakup `/tugaskawan/layanan/[slug]` (termasuk alias `olah-data` → `data`) dan `/tugaskawan/kontak`.

TugasKawan diposisikan sebagai **pendampingan/konsultasi/penyuntingan/desain/bantuan teknis** yang menjaga integritas akademik, bukan layanan pengerjaan tugas untuk diklaim sebagai karya orang lain.

---

## Daftar Isi

1. [Arsitektur Satu Root](#arsitektur-satu-root)
2. [Teknologi](#teknologi)
3. [Instalasi Cepat](#instalasi-cepat)
4. [Variabel Lingkungan](#variabel-lingkungan)
5. [Database Prisma & TugasKawan](#database-prisma--tugaskawan)
6. [Bot Telegram per Profil Layanan](#bot-telegram-per-profil-layanan)
7. [Modul LokerSumbarHub](#modul-lokersumbarhub)
8. [Skrip NPM](#skrip-npm)
9. [Keamanan & Pemisahan Akses](#keamanan--pemisahan-akses)
10. [Kesiapan Produksi](#kesiapan-produksi)
11. [Troubleshooting](#troubleshooting)

---

## Arsitektur Satu Root

Semua konfigurasi utama berada di root `D:\WEBSITE\lokersumbarhub` (bukan di dalam folder modul):

```text
.
├─ .env                     # Satu file environment untuk seluruh platform (jangan commit)
├─ .env.example             # Dokumentasi variabel
├─ prisma/
│  ├─ schema.prisma         # Satu schema Prisma / satu database
│  └─ migrations/           # Migrasi skema database
├─ bot-telegram/            # Bot Telegram Apps Script (profile-driven)
├─ scripts/
│  ├─ create-admin.mjs      # Buat admin TugasKawan di tabel Admin
│  └─ telegram-chatid.mjs   # Simpan TELEGRAM_CHAT_ID ke root .env
├─ src/
│  ├─ app/
│  │  ├─ page.tsx           # Gateway SUMBARHUB (/)
│  │  ├─ loker/page.tsx     # Beranda LokerSumbarHub (/loker)
│  │  ├─ tentang/, kontak/  # Informasi & kontak dua layanan
│  │  ├─ tugaskawan/        # Halaman TugasKawan (/tugaskawan/**)
│  │  └─ api/tugaskawan/**  # API terpisah untuk TugasKawan
│  ├─ components/           # Komponen bersama + brand SUMBARHUB
│  ├─ lib/prisma.ts         # Shared Prisma client
│  └─ tugaskawan/           # Modul internal TugasKawan (config, lib, services)
├─ public/tugaskawan/       # Aset TugasKawan
└─ README.md
```

Isolasi visual TugasKawan dilakukan lewat wrapper `.tk-scope` di `src/app/tugaskawan/layout.tsx` dan CSS scoped di `src/app/globals.css`, sehingga tema krem/oranye TugasKawan tidak menimpa tema biru portal karier.

---

## Teknologi

| Bagian | Teknologi |
| --- | --- |
| Framework | Next.js 15 (App Router), React 19 |
| Bahasa | TypeScript 5 |
| Styling | Tailwind CSS 3 |
| Ikon | lucide-react |
| Validasi | Zod |
| Database modul TugasKawan | Prisma 5 + Supabase/PostgreSQL |
| Penyimpanan modul loker | Tabel `LokerStore` di Prisma/Supabase (`DATA_MODE=supabase`, default) atau JSON lokal `data/db.json` untuk development (`DATA_MODE=local`) |
| Autentikasi | Cookie sesi bertanda tangan HMAC (loker: `SESSION_SECRET`) & `tk_admin_session` (TugasKawan: `ADMIN_SESSION_SECRET`) |
| Bot Telegram | Google Apps Script + webhook (Supabase yang sama) |
| PWA | Web App Manifest + Service Worker |

---

## Instalasi Cepat

Prasyarat: **Node.js 18.18+** (disarankan 20 LTS) dan npm.

```bash
cp .env.example .env
# isi DATABASE_URL, DIRECT_URL, kredensial Supabase, Telegram, dan rahasia sesi

npm install
npm run db:generate
npm run db:validate
npm run dev
```

Buka <http://localhost:3000> untuk gateway SUMBARHUB, `/loker` untuk portal karier, dan `/tugaskawan` untuk TugasKawan.

Pemeriksaan kualitas:

```bash
npm run typecheck
npm run lint
npm run build
```

---

## Variabel Lingkungan

Lihat `.env.example` untuk daftar lengkap. Ringkasan:

| Nama | Keterangan |
| --- | --- |
| `NEXT_PUBLIC_SITE_URL` | URL publik untuk metadata, sitemap, dan cookie `secure` di produksi |
| `SESSION_SECRET` | Rahasia sesi modul loker (min. 32 karakter acak) |
| `ADMIN_SESSION_SECRET` | Rahasia sesi admin TugasKawan (min. 32 karakter acak) |
| `DATA_MODE` | `supabase` (disarankan: tabel `LokerStore` di database Prisma yang sama) atau `local` (JSON untuk development/VPS dengan volume persisten) |
| `DATABASE_URL`, `DIRECT_URL` | Koneksi Prisma/Supabase (satu database untuk semua modul) |
| `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `SUPABASE_SECRET_KEY`, `SUPABASE_SERVICE_ROLE_KEY`, `SUPABASE_JWKS_URL` | Supabase REST/Storage & bot Apps Script |
| `TELEGRAM_BOT_TOKEN`, `TELEGRAM_CHAT_ID`, `ADMIN_CHAT_IDS`, `WEBHOOK_SECRET` | Bot Telegram & notifikasi |

> `BOT_PROFILE`, `TUGASKAWAN_INSTAGRAM`, dan `TUGASKAWAN_WHATSAPP` **tidak** disimpan di `.env` atau Script Properties. Ketiganya ada di database: tabel `BotSetting` (key `BOT_PROFILE`, `TUGASKAWAN_INSTAGRAM`, `TUGASKAWAN_WHATSAPP`) dan tabel `BotProfileConfig` (identitas per profil bot). Situs dan bot membaca nilai aktif dari database.

Password database harus URL-encoded (`$` → `%24`, `(` → `%28`, `)` → `%29`, `/` → `%2F`).

---

## Database Prisma & TugasKawan

Satu `prisma/schema.prisma` di root dipakai bersama oleh website dan bot. Tabel utama meliputi `Admin`, `Lead`, `Testimonial`, `ReviewRequest`, `PortfolioItem`, `Service`, `Faq`, `BotPromo`, `BotBroadcast`, `BotAdmin`, `BotSubscriber`, `LokerStore` (dokumen JSONB untuk modul loker), `LokerRole` (katalog peran), `LokerAccount` (akun & kredensial berbasis Telegram), dan `LokerOtp` (kode OTP ber-hash).

Saat `DATA_MODE=supabase`, `src/instrumentation.node.ts` memuat `LokerStore` sekali saat server start; `preloadDb()` memeriksa versi remote agar perubahan dari instance lain langsung terbaca, dan `mutateDb` menulis dengan optimistic locking (`version`) serta retry. CV PDF disimpan inline di `LokerStore` pada mode ini, sedangkan gambar TugasKawan memakai Supabase Storage bucket `uploads`.

```bash
npm run db:generate    # prisma generate
npm run db:validate    # prisma validate
npm run db:migrate     # prisma migrate dev
npm run db:deploy      # prisma migrate deploy (produksi)
npm run db:studio      # prisma studio
npm run admin:password -- <kata-sandi-baru>  # atur sandi admin (lihat scripts/create-admin.mjs)
```

> **Catatan integrasi:** modul loker dan TugasKawan sekarang berbagi satu database Prisma yang sama. Untuk skala besar, dokumen `LokerStore` dapat dipecah bertahap ke tabel relasional (`jobs`, `companies`, `applicants`, `applications`) mengikuti referensi `supabase/schema.sql` tanpa mengubah UI.

---

## Bot Telegram per Profil Layanan

Bot berada di `bot-telegram/` dan memakai **Apps Script + webhook** dengan database Supabase yang sama. Identitas bot diatur tanpa mengubah kode lewat key `BOT_PROFILE` di tabel `BotSetting` (bukan Script Property atau `.env`):

| `BOT_PROFILE` | Brand | Halaman | Instagram default |
| --- | --- | --- | --- |
| `tugaskawan` | TugasKawan by SUMBARHUB | `/tugaskawan` | `@tugaskawan.id` |
| `lokersumbarhub` | LokerSumbarHub by SUMBARHUB | `/loker` | `@lokersumbarhub` |
| `sumbarhub` | SUMBARHUB | `/` | `@tugaskawan.id` |

Script Properties wajib: `TELEGRAM_BOT_TOKEN`, `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`, dan `SITE_URL`. Detail setup, perintah bot, dan `setupDiagnose()` ada di `bot-telegram/README.md`.

Bantuan chat ID: `npm run bot:chatid` menyimpan `TELEGRAM_CHAT_ID` ke root `.env`.

---

## Modul LokerSumbarHub

### Akun, Peran, dan Sandi Admin (Database)

Pendaftaran pengguna dibuka di `/register` tanpa kata sandi: nama lengkap, nomor HP aktif, ID Telegram, pilihan peran dari tabel `LokerRole` (`job_seeker`, `employer`, `pic`, `leader`), lalu verifikasi kode OTP 6 angka yang dikirim bot Telegram (`TELEGRAM_BOT_TOKEN` / `@TugasKawanBot`) dan disimpan ber-hash di `LokerOtp`. Akun tersimpan di `LokerAccount` dan diproyeksikan ke `LokerStore` agar seluruh modul loker memakai data yang sama. Login pendaftar memakai tab **OTP Telegram** di `/login`.

Kata sandi admin **tidak disimpan di `.env`** (tidak ada `ADMIN_PASSWORD`). Kredensial admin tersimpan sebagai hash di database: `LokerAccount` (sumber verifikasi login LokerSumbarHub), `LokerStore.data.users` (proyeksi), dan tabel `Admin` (login `/tugaskawan/admin/login`). Perubahan sandi admin melalui `/api/auth/password` menyinkronkan ketiganya sekaligus. Untuk mengatur/mengganti sandi admin dari server: `npm run admin:password -- <kata-sandi-baru>`; untuk memastikan baris admin ada tanpa mengubah sandi: `npm run admin:ensure`.

Di lingkungan `development`, bootstrap default memakai `admin123` bila database masih kosong. Di `production`, bootstrap **tidak** memakai sandi statis: jalankan `npm run admin:password -- <kata-sandi-baru>` sebelum membuka akses login.

Web App Manifest juga tersimpan di `lokerStore.data.webManifest` (atau `data/db.json`) dan disajikan dinamis dari database melalui `/manifest.webmanifest` serta `/manifest.json`; dapat diedit di `/admin/pengaturan`. Path relatif otomatis disesuaikan dengan origin request. Catatan: jika Vercel Deployment Protection aktif pada preview, aktifkan bypass publik agar endpoint manifest dapat dijangkau Lighthouse/browser tanpa redirect `vercel.com/sso-api`.

Semua lowongan contoh diberi label **Data Demo**. Reset: hentikan server, hapus `data/db.json` (dan isi `data/resumes/` bila perlu), lalu jalankan ulang.

### Fitur Utama
- Pencarian lowongan dengan filter kata kunci, 19 kabupaten/kota, kategori, jenis pekerjaan, pendidikan, pengalaman, gaji, sistem kerja, dan tanggal; urutan terbaru/relevansi/gaji/deadline + paginasi.
- Detail lowongan dengan JSON-LD, lowongan serupa, peringatan anti-penipuan, simpan, bagikan, lapor, dan lamar langsung (atau redirect ke situs perusahaan untuk lowongan eksternal).
- Direktori `/kategori/[slug]`, `/lokasi/[slug]`, `/perusahaan/[slug]` dan artikel karier `/artikel`.
- Dashboard pencari kerja: profil, CV PDF (maks. 5 MB), CV Builder, simpan lowongan, lamaran & status, notifikasi.
- Dashboard perusahaan: profil, verifikasi, buat/sunting/impor/ekspor lowongan CSV, kelola kandidat.
- Panel admin `/admin`: pengguna, verifikasi perusahaan, moderasi lowongan, laporan, artikel, pengaturan situs, audit log.
- Validasi Zod, rate limiting, PWA (`/manifest.webmanifest`, `public/sw.js`, `/offline.html`).

### Impor & Ekspor Lowongan (Excel/CSV)
Tersedia di **Dashboard Perusahaan → Lowongan Saya**. Unduh template CSV, isi dengan kolom `judul`, `kategori`, `lokasi`, `jenis_pekerjaan`, `sistem_kerja`, `pendidikan`, `pengalaman_min`, `gaji_min`, `gaji_max`, `deskripsi`, `tanggung_jawab`, `persyaratan`, `keterampilan`, `benefit`, `jadwal_kerja`, `batas_pendaftaran`, `metode_pendaftaran`, `url_pendaftaran`; simpan sebagai **CSV UTF-8**. Maksimal 200 baris / 2 MB. Pisahkan nilai jamak dengan `|`. Lowongan valid masuk antrean moderasi admin.

---

## Skrip NPM

| Perintah | Fungsi |
| --- | --- |
| `npm run dev` | Server pengembangan |
| `npm run build`, `npm run start` | Build & jalankan produksi |
| `npm run typecheck`, `npm run lint` | Cek TypeScript & ESLint |
| `npm run db:validate`, `db:generate`, `db:migrate`, `db:deploy`, `db:push`, `db:studio` | Perintah Prisma |
| `npm run admin:create`, `npm run admin:ensure` | Pastikan baris admin ada di `LokerAccount`, `LokerStore`, dan `Admin` tanpa mengubah sandi |
| `npm run admin:password -- <sandi>` | Atur/ganti sandi admin secara sinkron di ketiga penyimpanan |
| `npm run bot:chatid` | Ambil & simpan chat ID Telegram |
| `npm run bot:telegram` | Jalankan bot Telegram lokal (referensi) |

---

## Keamanan & Pemisahan Akses

- Kata sandi loker di-hash dengan `scrypt`; sesi disimpan di cookie `HttpOnly` + `Secure` saat HTTPS.
- Cookie admin TugasKawan terpisah (`tk_admin_session`) dan endpoint API terpisah (`/api/tugaskawan/**`).
- Otorisasi berbasis peran diperiksa di server component dan setiap endpoint API.
- Admin loker tidak otomatis memiliki akses pesanan/pembayaran TugasKawan; pelamar tidak otomatis menjadi pelanggan TugasKawan.
- Endpoint publik dilindungi rate limiting; tindakan admin loker dicatat di audit log.
- Validasi input, sanitasi upload, verifikasi pembayaran di server, perlindungan data pribadi, backup, dan uji keamanan wajib sebelum menerima data produksi.

---

## Kesiapan Produksi

1. Tetapkan domain tunggal di `NEXT_PUBLIC_SITE_URL` (mis. `https://sumbarhub.id`), isi `SESSION_SECRET` & `ADMIN_SESSION_SECRET` minimal 32 karakter acak, dan pastikan `DATA_MODE=supabase`; jangan commit `.env`. Aplikasi akan menolak berjalan di produksi bila `SESSION_SECRET` kosong.
2. Terapkan migrasi Prisma (`npm run db:deploy`) dan pastikan tabel `BotPromo` sesuai profil bot aktif.
3. Ganti/hapus akun & data demo, siapkan admin privat, HTTPS, backup, dan monitoring.
4. Pastikan tabel `LokerStore` sudah ada (`npm run db:deploy`) dan bucket Supabase `uploads` tersedia sebelum memakai hosting serverless.
5. Uji fungsional (pencarian/lamaran/layanan/konsultasi/status), keamanan (role, upload, privasi, pembayaran), SEO (title/meta/sitemap/robots/canonical/404), mobile, dan performa.
6. Jalankan `npm run typecheck && npm run lint && npm run build && npm run db:validate` sebelum deploy.

---

## Troubleshooting

| Masalah | Solusi |
| --- | --- |
| Data loker tidak muncul / ingin reset | Hentikan server, hapus `data/db.json` dan isi `data/resumes/`, jalankan ulang. |
| Login loker gagal setelah `SESSION_SECRET` diubah | Cookie lama tidak valid; hapus cookie situs lalu masuk kembali. |
| Halaman TugasKawan tampil tanpa gaya krem/oranye | Pastikan berada di bawah `src/app/tugaskawan/layout.tsx` (wrapper `.tk-scope`). |
| Bot mengirim promo LokerSumbarHub / KawanNugas lama ke TugasKawan | Set key `BOT_PROFILE=tugaskawan` di tabel `BotSetting`, lalu jalankan `npm run db:deploy` agar `BotPromo` & `BotBroadcast` diselaraskan dengan `BotProfileConfig.tugaskawan`. |
| Bot mengirim pesan berulang / tidak sesuai jadwal | Jalankan `setupInstallAutoBroadcastTrigger()` dari editor Apps Script untuk memasang satu trigger harian bersih sesuai `BotPromo.autoBroadcastTime` (default `16:00` WIB), atau `setupRemoveAutoBroadcastTrigger()` bila tidak memakai auto siaran. |
| Link review bot 404 | Pastikan bot memakai `/tugaskawan/review/<token>` (sudah diperbarui di `.gs`). |
| PWA tidak muncul tombol Install | Jalankan `npm run start` (produksi) dan akses lewat `localhost` atau HTTPS. |
| Impor CSV gagal terbaca | Simpan sebagai CSV UTF-8, baris pertama judul kolom, gunakan template resmi. |

---

© SUMBARHUB · LokerSumbarHub & TugasKawan — One Hub. Two Solutions.
