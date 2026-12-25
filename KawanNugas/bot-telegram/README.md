# Bot Telegram KawanNugas (Google Apps Script)

Bot Telegram ini sekarang **berbasis Apps Script + webhook** (tanpa VPS/polling). Data disimpan ke **Supabase** yang sama dengan website/admin (`BotPromo`, `BotBroadcast`, `BotAdmin`, `BotSubscriber`, `Lead`, `Testimonial`, `ReviewRequest`).

Script ID Apps Script yang dipakai folder ini:
- `1BzZDSQcioGgGoMdOAz0dugn85OQw575g1pcWU0p6q-DlfXq3azLsvCkO` (lihat `.clasp.json`)

## Fitur
- `/start` promo publik + tombol WhatsApp/Instagram/Chat ID.
- Panel admin inline keyboard (privat / grup / topik forum): Promosi, Broadcast, Admin, Topik, Lead, Review, Testimoni.
- CRUD template broadcast + kirim ke target: semua, DM, grup biasa, semua topik, chat tertentu, atau topik tertentu.
- Admin DB (`BotAdmin`) + auto-bind `@username` ke chat ID saat admin kirim pesan.
- Pencatatan subscriber/chat/topik otomatis (`BotSubscriber`).
- `/request Nama | Kontak` membuat link review; balas dengan foto+caption untuk simpan testimoni ke Supabase Storage + tabel `Testimonial`.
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
   - `SITE_URL` (contoh `https://domainmu.com`)
   - `ADMIN_CHAT_IDS` (opsional, koma; contoh `7870070178`)
   - `WEBHOOK_SECRET` (opsional, disarankan)
   - `WEBAPP_URL` (URL deployment web app `/exec`, diisi setelah deploy)
3. Deploy: **Deploy > New deployment > Web app**
   - Execute as: `Me`
   - Who has access: `Anyone`
   - Salin URL `/exec` ke Script Property `WEBAPP_URL`.
4. Jalankan fungsi manual dari editor:
   - `setupDiagnose()` (cek config)
   - `setupSyncEnvAdmins()` (opsional, sync admin dari property)
   - `setupSetWebhook()` (pasang webhook Telegram)
   - `setupWebhookInfo()` (pastikan webhook aktif)

## Perintah Bot
- Publik: `/start`, `/chatid`
- Admin: `/menu`, `/promosi`, `/broadcast`, `/admins`, `/adminadd`, `/adminremove`, `/leads`, `/reviews`, `/testimoni`, `/request`, `/batal`

## Catatan
- Webhook hanya menerima update saat deployment Apps Script aktif.
- Untuk topik grup forum: bot harus ada di grup; kirim `/start`/`/chatid` di topik agar terdaftar target broadcast.
- `index.js` lama (Node polling) tetap disimpan sebagai referensi; runtime utama yang diminta sekarang adalah Apps Script.
- Jangan commit token/secret ke git.
