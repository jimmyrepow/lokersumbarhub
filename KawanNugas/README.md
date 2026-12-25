# KawanNugas (Next.js + Supabase + Prisma)

Website landing page + form konsultasi minimalis, panel admin untuk kelola Lead, Testimoni, Review Request, dan Portfolio, serta bot Telegram untuk notifikasi & review foto.

## Peta aplikasi dalam repositori

- **Portal lowongan utama:** aplikasi LokerSumbarHub berada di `WEB LOKER SUMBAR`. Jalankan `npm install` dan `npm run dev` dari folder itu; arahkan Root Directory hosting ke folder yang sama.
- **KawanNugas/TugasKawan:** aplikasi ini tetap berada di root repositori. Integrasi dan konfigurasi bot Telegram tetap berada di `bot-telegram/` dan dikelola terpisah.
- Kedua website memakai konfigurasi dan deployment masing-masing. Bot Telegram bukan fitur LokerSumbarHub; jangan salin token, webhook, atau konfigurasi bot ke folder/env LokerSumbarHub.

## Stack
- Next.js 14 (App Router) + TypeScript + Tailwind CSS
- Prisma ORM + Supabase Postgres & Supabase Storage (`uploads`)
- Telegram Bot API (notifikasi lead, permintaan review, & bot admin)

## Setup
1. Install dependency:
   ```bash
   npm install
   ```
2. Isi `.env` (lihat `.env.example`), termasuk kredensial Supabase & secret admin.
3. Generate Prisma client & jalankan migrasi:
   ```bash
   npm run db:generate
   npm run db:migrate
   npm run db:deploy
   ```
4. Buat akun admin pertama (tabel `Admin`, hash scrypt):
   ```bash
   npm run admin:create -- <username> <password>
   ```
5. Jalankan dev server:
   ```bash
   npm run dev
   ```

## Database / Migrasi
- `npm run db:migrate` — buat & jalankan migrasi dev.
- `npm run db:deploy` — jalankan migrasi di production.
- `npm run db:studio` — buka Prisma Studio.

Tabel utama: `Lead`, `Admin`, `Testimonial`, `ReviewRequest`, `PortfolioItem`, `BotPromo`, `BotBroadcast`, `BotAdmin`, `BotSubscriber` (per topik grup), `Service`, `Faq`.
`Lead` menyimpan `detail` + `source` saja (nama/kontak/kategori opsional & bukan lagi diisi form).

> Catatan: password DB di connection string harus URL-encoded (`$` -> `%24`, `(` -> `%28`, `)` -> `%29`, `/` -> `%2F`).

## Form -> Database -> Telegram
Form konsultasi (`/#konsultasi`) POST ke `/api/consultation`:
1. Validasi server-side (detail kebutuhan minimal 10 karakter).
2. Simpan ke tabel `Lead`.
3. Kirim notifikasi ke Telegram (jika bot dikonfigurasi), lalu lanjutkan via WhatsApp/Instagram.

## Panel Admin
- Login: `/admin/login` (memakai tabel `Admin`, **tanpa Supabase Auth**; sesi cookie HttpOnly bertanda tangan HMAC).
- Dashboard: `/admin` — Ringkasan, Lead, Testimoni, Review, Portfolio, Bot Telegram (promosi + tombol WhatsApp/Instagram, CRUD template broadcast per chat/topik grup, & CRUD admin Telegram berbasis database/username).
- Upload gambar: `POST /api/admin/upload` → Supabase Storage bucket publik `uploads` (auto-create, maks 2 MB, JPG/PNG/WebP).
- Testimoni bisa diunggah foto + diatur publikasi (`published`) + rating.
- Review Request membuat token unik dan tautan publik `/review/<token>`; klien mengisi review + foto lewat `/api/review/upload`, lalu `Testimonial` dibuat otomatis & status menjadi `REPLIED`.
- Portfolio dari panel admin (`active: true`) langsung tampil di homepage & `/portfolio`; jika database kosong, fallback ke data demo.

Keamanan:
- `ADMIN_SESSION_SECRET` wajib diisi (minimal 32 karakter acak).
- Password admin di-hash dengan `scrypt`, tidak pernah disimpan plaintext.
- Semua API admin memverifikasi sesi di server.

## Telegram Bot
Lihat `bot-telegram/README.md`. Ringkasnya:
- Isi `TELEGRAM_BOT_TOKEN`; kirim `/start` ke bot lalu jalankan `npm run bot:chatid` untuk mengisi `TELEGRAM_CHAT_ID` & `ADMIN_CHAT_IDS` otomatis.
- Jalankan `npm run bot:telegram` (berjalan terus dengan polling).
- `/start` publik mengirim pesan promosi dari tabel `BotPromo`; bisa diubah lewat tab **Bot Telegram** di `/admin` atau perintah `/promosi` di Telegram, termasuk broadcast ke `BotSubscriber`.
- Website mengirim notifikasi lead baru & permintaan review ke `ADMIN_CHAT_IDS` (atau `TELEGRAM_CHAT_ID`).
- Jika chat ID kosong, notifikasi admin di-skip & perintah admin ditolak, tetapi `/start` dan website tetap berjalan normal.

## Konfigurasi konten
- Identitas situs (nama, tagline, deskripsi, Instagram, WhatsApp): `src/config/site.ts`
- Metadata halaman (title, OG, favicon): `src/config/metadata.ts`
- Navigasi & tautan: `src/config/navigation.ts`, `src/config/links.ts`
- Aturan form konsultasi: `src/config/consultation.ts`
- Konten terpisah per domain: `src/data/services.ts`, `src/data/portfolio.ts`, `src/data/faqs.ts`, `src/data/home.ts`, `src/data/layanan.ts`, `src/data/consultation.ts`
- Tipe bersama: `src/types/content.ts`, `src/types/consultation.ts`, `src/types/admin.ts`
- Nomor WhatsApp (opsional, untuk tombol WA): `site.whatsapp` di `src/config/site.ts` (format `628xxxxxxxxxx`).
- Aset gambar: semua gambar memakai WebP terkompres (`hero.webp`, `logo.webp`, `og-image.webp`, `icon-*.webp`). Sumber ada di `images/`, versi web di `public/images/` (dipetakan di `src/config/images.ts`) serta `public/og-image.webp`, `public/favicon.webp`, `public/apple-touch-icon.webp` (fallback SVG: `public/favicon.svg`).

## Struktur modular
```text
src/
  app/                       # Routing App Router; halaman & API route tipis
  admin/                     # Login & dashboard admin
  review/[token]/            # Form review publik
  config/                    # Konfigurasi situs, tautan, navigasi, metadata, aturan form
  types/                     # Definisi tipe bersama
  data/                      # Data konten statis per domain
  hooks/                     # Hook client (useConsultationForm)
  lib/
    auth/                    # Password hash & sesi admin
    api/, format/, http/     # Klien fetch, formatter pesan, helper respons JSON
    services/                # Consultation, telegram, storage, public-content
    validation/              # Validasi bersama client/server
    prisma.ts                # Singleton PrismaClient
  components/
    ui/, layout/, hero/, services/, portfolio/, faq/, consultation/
    admin/                   # LoginForm, Dashboard, panelLead/Testimoni/Review/Portfolio
    review/                  # ReviewForm publik
    sections/                # Komposisi section per halaman
bot-telegram/                # Bot polling Telegram + README
scripts/create-admin.mjs     # Bootstrap akun admin
```
Build (`npm run build`) menjalankan `prisma generate` sebelum `next build` agar Prisma Client selalu terbaru saat deploy ke Vercel.

## Catatan keamanan
Jangan commit `.env` / secret key ke git. Secret yang sudah pernah dibagikan sebaiknya di-rotate di dashboard Supabase.
