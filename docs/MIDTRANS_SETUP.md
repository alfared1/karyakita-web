# Panduan Setup Midtrans Snap Payment Gateway (KaryaKita)

Panduan ini menjelaskan cara mengaktifkan pembayaran otomatis **Midtrans Snap** (QRIS, E-Wallet, dan Virtual Account bebas riba/paylater) di **KaryaKita AI & Venture Studio** (`https://karyakita-ai.vercel.app/`).

---

## 1. Mengambil Keys di Midtrans Merchant Administration Portal (MAP)

1. Login ke [Midtrans Dashboard (MAP)](https://dashboard.midtrans.com/).
2. Di pojok kiri atas, pilih environment:
   - **Sandbox** (untuk uji coba tanpa uang sungguhan)
   - **Production** (setelah verifikasi dokumen KYB/KYC disetujui Midtrans)
3. Masuk ke menu **Settings > Access Keys**, lalu salin:
   - **Client Key** → isi ke `NEXT_PUBLIC_MIDTRANS_CLIENT_KEY`
   - **Server Key** → isi ke `MIDTRANS_SERVER_KEY` (**RAHASIA SERVER, jangan pernah pakai prefix `NEXT_PUBLIC_`**)
   - **Signature Secret Key** (jika tersedia pada pengaturan Signature/Security terbaru MAP) → isi ke `MIDTRANS_SIGNATURE_SECRET_KEY` *(bila dikosongkan, sistem otomatis fallback ke `MIDTRANS_SERVER_KEY`)*.

---

## 2. Konfigurasi Notification & Redirect URL di MAP

Masuk ke menu **Settings > Configuration** di Midtrans MAP (lakukan pada **Sandbox** terlebih dahulu, lalu ulangi di **Production** saat Go-Live):

| Pengaturan di Midtrans MAP | Nilai yang Wajib Diisi |
|---|---|
| **Payment Notification URL** | `https://karyakita-ai.vercel.app/api/webhooks/midtrans` |
| **Recurring Notification URL** | *(Kosongkan / sama dengan di atas)* |
| **Finish Redirect URL** | `https://karyakita-ai.vercel.app/status` |
| **Unfinish Redirect URL** | `https://karyakita-ai.vercel.app/status` |
| **Error Redirect URL** | `https://karyakita-ai.vercel.app/status` |

> **Catatan Keamanan:** Callback browser `onSuccess` dan Redirect URL hanya berfungsi sebagai pengarah halaman. Perubahan status pesanan (`PAID_100_VERIFIED` / `DP_50_VERIFIED`) **hanya diproses oleh server** setelah menerima webhook bertanda tangan SHA-512 valid pada `/api/webhooks/midtrans`.

---

## 3. Environment Variables (`.env` Lokal & Vercel)

### Mode Sandbox (Pengujian)
```env
MIDTRANS_IS_PRODUCTION="false"
MIDTRANS_SERVER_KEY="SB-Mid-server-xxxxxxxxxxxxxxxxxxxx"
MIDTRANS_SIGNATURE_SECRET_KEY=""
NEXT_PUBLIC_MIDTRANS_IS_PRODUCTION="false"
NEXT_PUBLIC_MIDTRANS_CLIENT_KEY="SB-Mid-client-xxxxxxxxxxxxxxxxxxxx"
NEXT_PUBLIC_APP_URL="https://karyakita-ai.vercel.app"
```

### Mode Production (Go-Live)
```env
MIDTRANS_IS_PRODUCTION="true"
MIDTRANS_SERVER_KEY="Mid-server-xxxxxxxxxxxxxxxxxxxx"
MIDTRANS_SIGNATURE_SECRET_KEY="Mid-sig-xxxxxxxxxxxxxxxxxxxx"
NEXT_PUBLIC_MIDTRANS_IS_PRODUCTION="true"
NEXT_PUBLIC_MIDTRANS_CLIENT_KEY="Mid-client-xxxxxxxxxxxxxxxxxxxx"
NEXT_PUBLIC_APP_URL="https://karyakita-ai.vercel.app"
```

Pastikan variabel di atas juga dipasang pada **Vercel Dashboard > Project Settings > Environment Variables**, lalu lakukan *redeploy* agar `NEXT_PUBLIC_*` ikut ter-bundle.

---

## 4. Kepatuhan Syariah (`enabled_payments`)

Seluruh transaksi yang dibuat melalui `/api/payment/midtrans/create` hanya mengaktifkan kanal pembayaran tunai/debit/transfer tanpa bunga dan tanpa cicilan ribawi:

- `other_qris` (QRIS)
- `gopay`, `shopeepay` (E-Wallet)
- `bca_va`, `bni_va`, `bri_va`, `permata_va`, `echannel` (Mandiri Bill/VA), `cimb_va`

Kanal `credit_card`, `akulaku`, `kredivo`, dan fitur *paylater* **dilarang keras** dan otomatis tidak dikirim ke Snap API.

---

## 5. Cara Menguji dengan Midtrans Payment Simulator (Sandbox)

1. Pastikan seluruh key Sandbox sudah terpasang di `.env` / Vercel dan `MIDTRANS_IS_PRODUCTION="false"`.
2. Buka `/daftar/ai-academy` atau `/pay/[token]`, klik tombol **"Bayar Instan via Midtrans"**.
3. Pada **Snap Popup**, pilih metode uji coba misalnya **BCA Virtual Account** atau **QRIS**, lalu klik **See Account Number** / tampilkan QR.
4. Salin Nomor Virtual Account atau URL gambar QR yang muncul.
5. Buka [Midtrans Payment Simulator](https://simulator.sandbox.midtrans.com/):
   - Pilih simulator sesuai kanal (mis. **BCA Virtual Account** atau **QRIS**).
   - Tempel Nomor VA / QR URL, klik **Inquire**, lalu klik **Pay**.
6. Dalam beberapa detik Midtrans akan mengirim webhook `settlement` ke `/api/webhooks/midtrans`.
7. Halaman `/status/[orderCode]` yang melakukan *auto-polling* setiap 4 detik akan otomatis membuka kotak akses **WhatsApp Group, Google Meet, & Prompt Pack AI** (untuk AI Academy) atau membuka gerbang **DP 50% / Pelunasan 50%** (untuk proyek B2B di **KaryaKita Hub**).

---

## 6. Tes Webhook Lokal Tanpa Key Sandbox

Untuk menguji validasi signature SHA-512, idempotensi, dan perubahan database secara lokal:

```bash
npm run test:midtrans
```
