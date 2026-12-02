# Panduan Setup Mayar Payment Gateway (5 Menit Tayang)

Website **KaryaKita** (`https://karyakita-ai.vercel.app/`) mendukung **2 mode integrasi Mayar** yang saling melengkapi agar Anda bisa langsung menerima pembayaran hari ini dalam 5 menit, lalu beralih ke otomasi penuh kapan saja.

---

## Jalur 1: Cara 5 Menit Tanpa API (`MAYAR_MODE="PAYMENT_LINK"`)

Cocok untuk langsung meluncurkan pendaftaran **KaryaKita AI Academy Batch 1 (Rp25.000)** tanpa menunggu konfigurasi API:

1. Daftar / login ke [Mayar (`mayar.id`)](https://mayar.id/) dan selesaikan verifikasi dasar akun.
2. Buat produk / **Payment Link** baru:
   - **Nama Produk / Event:** `Workshop KaryaKita AI Academy — Batch 1`
   - **Harga:** `Rp25.000`
   - **Metode Pembayaran (Wajib Patuh Syariah):** Aktifkan **hanya QRIS, E-Wallet, dan Virtual Account Bank**. **Matikan opsi PayLater / Akulaku / Cicilan**.
   - *(Opsional)* Aktifkan opsi **bebankan biaya layanan ke pembeli** jika ingin dana Rp25.000 masuk utuh.
3. Pada bagian **Custom Redirect URL** setelah pembayaran berhasil, isi:
   ```text
   https://karyakita-ai.vercel.app/status/terima-kasih
   ```
4. Salin tautan Payment Link yang terbit (contoh: `https://karyakita.myr.id/pl/ai-academy-batch1`).
5. Pasang di **Vercel Environment Variables (Production)**:
   - `MAYAR_MODE` = `"PAYMENT_LINK"`
   - `NEXT_PUBLIC_MAYAR_MODE` = `"PAYMENT_LINK"`
   - `NEXT_PUBLIC_MAYAR_ACADEMY_URL` = `"<tautan_payment_link_mayar_anda>"`
6. Redeploy Vercel — tombol **"Bayar Instan via Mayar (QRIS / VA / E-Wallet)"** langsung aktif!

> Selama `NEXT_PUBLIC_MAYAR_ACADEMY_URL` belum diisi, sistem otomatis mengarahkan peserta ke **Transfer Manual Bank Syariah (BSI 7350300672 a.n. Syauqi Muhammad Al Fatih (CEO))** tanpa error.

---

## Jalur 2: Otomatis Penuh via Mayar Headless API V2 + Webhook (`MAYAR_MODE="HEADLESS_API"`)

Cocok untuk otomatisasi penuh **AI Academy** sekaligus tagihan dinamis **DP 50% / Pelunasan 50% klien B2B** di `/pay/[token]` yang langsung membuka gerbang **KaryaKita Hub OS**.

1. Login ke Dashboard Mayar dan buka menu API Keys: **`https://web.mayar.id/api-keys`** (gunakan Sandbox `api.mayar.io` atau Production `api.mayar.id`).
2. Salin **API Key** Mayar Anda (perlu diketahui: API selalu memakai **V2 `/hl/v2`**, bukan V1 yang sudah deprecated).
3. Di Dashboard Mayar, buka menu **Integration > Webhook**, lalu pasang URL Webhook berikut:
   ```text
   https://karyakita-ai.vercel.app/api/webhooks/mayar
   ```
   *(Opsional: jika ingin menambahkan proteksi query token, isi `?secret=TOKEN_ANDA` dan samakan pada env `MAYAR_WEBHOOK_SECRET`).*
4. Klik tombol **Test URL** di Dashboard Mayar untuk memastikan endpoint membalas `200 OK`.
5. Pasang Environment Variables berikut di **Vercel Production**:
   ```env
   MAYAR_MODE="HEADLESS_API"
   NEXT_PUBLIC_MAYAR_MODE="HEADLESS_API"
   MAYAR_IS_PRODUCTION="true"   # "false" untuk Sandbox (api.mayar.io/hl/v2), "true" untuk Production (api.mayar.id/hl/v2)
   MAYAR_API_KEY="paste_api_key_mayar_anda"
   MAYAR_WEBHOOK_SECRET=""      # opsional
   NEXT_PUBLIC_APP_URL="https://karyakita-ai.vercel.app"
   ```
6. Redeploy Vercel.

---

## Cara Kerja Webhook & Pengujian Lokal

- Endpoint `POST /api/webhooks/mayar` memproses event **`payment.received`** secara **idempoten** di dalam `prisma.$transaction`:
  - **AI Academy (`PUBLIC_FULL_100`)** & **Pelunasan B2B (`WAITING_FINAL_50`)** → berubah ke **`PAID_100_VERIFIED`** (membuka akses Grup WA, Google Meet, Prompt Pack, atau Master Files).
  - **DP 50% B2B (`LOCKED_WAITING_DP`)** → berubah ke **`DP_50_VERIFIED`** (membuka gerbang produksi di **KaryaKita Hub**).
  - Event non-pelunasan seperti **`payment.reminder`** diabaikan dengan aman (`200 OK`).
- Untuk menguji endpoint webhook secara lokal sebelum deploy:
  ```bash
  npm run test:mayar
  ```
