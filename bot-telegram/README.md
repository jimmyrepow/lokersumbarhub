# Bot Telegram SUMBARHUB (Google Apps Script)

Bot Telegram ini **berbasis Apps Script + webhook** (tanpa VPS/polling) dan melayani ekosistem **SUMBARHUB**. Profil identitas bot dapat diubah per layanan lewat tabel database `BotSetting` (key `BOT_PROFILE`) tanpa mengganti kode dan tanpa `.env`. Data disimpan ke **Supabase** yang sama dengan website/admin (`BotPromo`, `BotBroadcast`, `BotAdmin`, `BotSubscriber`, `BotSetting`, `BotProfileConfig`, `Lead`, `Testimonial`, `ReviewRequest`).

Script ID Apps Script yang dipakai folder ini:
- `1BzZDSQcioGgGoMdOAz0dugn85OQw575g1pcWU0p6q-DlfXq3azLsvCkO` (lihat `.clasp.json`)

## Struktur Modul (`src/`)
Semua file `.gs` dipecah per tanggung jawab agar mudah dirawat. Baris kode dijaga maksimal ~120 karakter.

```text
src/
├─ config/
│  └─ config.gs            # Script Properties, profil aktif, validasi URL
├─ core/
│  ├─ main.gs              # Entry point doGet/doPost, dedupe update
│  ├─ router.gs            # Routing pesan, command, callback, my_chat_member
│  ├─ keyboards.gs         # Semua keyboard reply/inline
│  ├─ bot.gs               # Utilitas teks, URL, WhatsApp, Instagram
│  ├─ context.gs           # Context chat, kirim/edit pesan, pending state
│  ├─ tg.gs                # Lapis Telegram API
│  └─ supabase.gs          # Lapis Supabase REST/Storage
├─ data/
│  ├─ data_promo.gs        # BotPromo, kanal promo, subscriber
│  ├─ data_admins.gs       # BotAdmin, cek/tambah/ubah/hapus admin
│  ├─ data_broadcast.gs    # Target subscriber & template broadcast
│  └─ data_content.gs      # Lead, review request, testimoni
├─ handlers/
│  ├─ handlers_public.gs   # /start, /menu, /chatid
│  ├─ handlers_admin.gs    # Daftar admin & /promosi
│  ├─ handlers.gs          # Lead, review, testimoni, /request, foto review
│  ├─ handlers_pending.gs  # Input teks dari state pending
│  ├─ handlers_callback.gs # Tombol inline & throttle klik
│  ├─ broadcast.gs         # Broadcast manual & editor template
│  └─ auto_broadcast.gs    # Siaran harian otomatis
└─ setup/
   ├─ setup.gs             # Set webhook, diagnosa, tes kirim
   └─ triggers.gs          # Pasang/reset trigger siaran harian
```

> Webhook memakai `HtmlService` agar Apps Script mengembalikan HTTP `200` langsung. `ContentService` memicu `302` yang ditolak webhook Telegram.

## Profil Layanan (`BotSetting.BOT_PROFILE`)
Identitas aktif wajib dibaca dari Supabase: `BotSetting.BOT_PROFILE` memilih baris di `BotProfileConfig`, yang menjadi sumber brand, path, Instagram, WhatsApp, dan promo awal. Instagram/WhatsApp TugasKawan mengikuti key `TUGASKAWAN_INSTAGRAM` dan `TUGASKAWAN_WHATSAPP` agar sama dengan website. Bot tidak memiliki daftar profil atau teks promo cadangan di kode. Bila setting/profil tidak ada atau Supabase gagal, webhook menolak memproses update dan `setupDiagnose()` menampilkan penyebabnya; bot tidak diam-diam berpindah ke profil lain.

| Nilai | Brand | Halaman Website | Instagram Default |
| --- | --- | --- | --- |
| `tugaskawan` (default) | TugasKawan by SUMBARHUB | `/tugaskawan` | `@tugaskawan.id` |
| `lokersumbarhub` | LokerSumbarHub by SUMBARHUB | `/loker` | `@lokersumbarhub` |
| `sumbarhub` | SUMBARHUB | `/` | `@tugaskawan.id` |

`BotPromo` adalah konfigurasi aktif yang dibaca oleh bot dan dikelola melalui web admin/menu bot. Jika baris tersebut belum ada, bot membuatnya sekali dari `BotProfileConfig` di Supabase; jika pembacaan atau penyimpanan gagal, operasi dilaporkan gagal dan tidak memakai konfigurasi lokal.

## Fitur
- `/start` promo publik + tombol WhatsApp/Instagram/Chat ID.
- Panel admin inline keyboard (privat / grup / topik forum): Promosi, Broadcast, Admin, Topik, Lead, Review, Testimoni.
- CRUD template broadcast + kirim ke target: semua, DM, grup biasa, semua topik, chat tertentu, atau topik tertentu.
- Admin DB (`BotAdmin`) + auto-bind `@username` ke chat ID saat admin kirim pesan.
- Pencatatan subscriber/chat/topik otomatis (`BotSubscriber`).
- `/request Nama | Kontak` membuat link review `/tugaskawan/review/<token>`; balas dengan foto+caption untuk simpan testimoni ke Supabase Storage + tabel `Testimonial`.
- Notifikasi web tetap lewat `src/lib/services/telegram.ts` (token sama).

## Setup (Apps Script)
1. Buka project Apps Script dengan `clasp` dari folder `bot-telegram`:
   ```bash
   cd bot-telegram
   clasp login
   clasp push
   ```
2. Di Apps Script > **Project Settings > Script properties**, isi:
   - `TELEGRAM_BOT_TOKEN`
   - `SUPABASE_URL`
   - `SUPABASE_SERVICE_ROLE_KEY`
   - `SITE_URL` (contoh `https://sumbarhub.id`)
   - `ADMIN_CHAT_IDS` (opsional, koma; contoh `7870070178`)
   - `WEBHOOK_SECRET` (opsional, disarankan)
   - `WEBAPP_URL` (URL deployment web app `/exec`, diisi setelah deploy)
3. Deploy: **Deploy > New deployment > Web app**
   - Execute as: `Me`
   - Who has access: `Anyone`
   - Salin URL `/exec` ke Script Property `WEBAPP_URL`.
4. Jalankan fungsi manual dari editor:
   - `setupDiagnose()` (cek config & profil aktif)
   - `setupSyncEnvAdmins()` (opsional, sync admin dari property)
   - `setupTestSendStart()` (kirim tes promo sesuai profil ke admin)
   - `setupSetWebhook()` (pasang webhook Telegram)
   - `setupWebhookInfo()` (pastikan webhook aktif)
   - `setupInstallAutoBroadcastTrigger()` (pasang trigger siaran harian)

## Database
- Jalankan `npm run db:deploy` untuk menerapkan migrasi Prisma, termasuk memastikan setting profil serta baris awal `BotPromo` dan memperbarui data promo lama yang masih berlabel KawanNugas.
- Jangan membuat `BotSetting` atau `BotProfileConfig` secara manual dari kode bot. Migrasi menyediakan profil awal; perubahan teks promo dan kanal aktif dilakukan di web admin atau menu bot.
- `SITE_URL` tetap merupakan URL origin untuk membentuk tautan absolut. Profil, kontak, dan isi promo berasal dari Supabase.

## Perintah Bot
- Publik: `/start`, `/chatid`
- Admin: `/menu`, `/promosi`, `/broadcast`, `/admins`, `/adminadd`, `/adminremove`, `/leads`, `/reviews`, `/testimoni`, `/request`, `/batal`

## Siaran Harian (Auto Broadcast)
- Pesan promo dikirim **1x sehari** pada jam di `BotPromo.autoBroadcastTime` (default `16:00` WIB, toleransi ±15 menit). Jam diatur dari web admin, database, atau `/promosi time 16:00`.
- Trigger-nya **satu** saja: `autoBroadcastTick` harian pada jam itu. Jangan pasang trigger lain.
- Bila jam diubah lewat web/DB dan `WEBAPP_URL` terisi di `.env`, trigger langsung pindah (disarankan `WEBHOOK_SECRET` juga diisi di Script Properties & `.env`); jika tidak, trigger pindah pada tick berikutnya **tanpa mengirim promo lebih awal**.
- Pastikan `appsscript.json` memakai `"timeZone": "Asia/Jakarta"` agar `.atHour()` sesuai WIB.
- Bila pesan dobel, jalankan `setupStopAllTriggersExceptBroadcast()` (menu "Reset Semua Trigger") lalu `setupDiagnose()`.
- Bila siaran hari ini sudah terkirim tapi ingin kirim ulang, jalankan `setupResetTickGuard()` (menu "Reset Penanda Siaran Hari Ini").

## Catatan
- Webhook hanya menerima update saat deployment Apps Script aktif.
- Untuk topik grup forum: bot harus ada di grup; kirim `/start`/`/chatid` di topik agar terdaftar target broadcast.
- `index.js` lama (Node polling) tetap disimpan sebagai referensi; runtime utama yang diminta sekarang adalah Apps Script.
- Jangan commit token/secret ke git.
