/**
 * Isi Prompt Pack terkunci KaryaKita AI Academy — HANYA untuk server.
 * Jangan impor file ini dari komponen klien: teksnya disajikan lewat
 * /api/academy/materials setelah kode akses peserta terverifikasi.
 */

export const LOCKED_PROMPT_BODIES: Record<string, string> = {
  "promosi-30-hari": `Peran: Kamu adalah konsultan pemasaran digital untuk UMKM dengan anggaran promosi kecil.

Tugas: Buat rencana promosi 30 hari untuk usaha saya.

Konteks:
- Usaha: [nama & jenis usaha]
- Produk unggulan: [produk + harga]
- Target pembeli: [usia, lokasi, kebiasaan]
- Kanal yang dipakai: [Instagram / TikTok / WhatsApp Status / marketplace]
- Anggaran promosi per bulan: [Rp...]
- Tujuan bulan ini: [misal: 100 pesanan / 500 pengikut baru]

Format:
1. Tabel 30 baris: Hari | Kanal | Ide Konten | Penawaran/Promo | Ajakan.
2. Bagi menjadi 4 minggu dengan tema mingguan yang jelas (kenalan, edukasi, bukti, penawaran).
3. Target sederhana yang bisa diukur di akhir tiap minggu.
4. 3 ide promo hemat biaya yang tidak memakai diskon besar.
5. Catatan: hindari klaim berlebihan dan janji yang tidak bisa dipenuhi.`,

  "deskripsi-produk-marketplace": `Peran: Kamu adalah copywriter marketplace yang paham SEO Shopee & Tokopedia.

Tugas: Tulis listing produk yang jujur, rapi, dan meyakinkan.

Konteks:
- Nama produk: [nama]
- Bahan/spesifikasi: [detail]
- Keunggulan dibanding produk lain: [poin]
- Target pembeli: [siapa]
- Kata kunci yang sering dicari: [3–5 kata kunci]

Format:
1. 3 pilihan judul (maksimal 70 karakter, kata kunci utama di depan).
2. Deskripsi 120–180 kata: masalah pembeli → solusi produk → bukti/detail → ajakan.
3. 5 poin keunggulan berbentuk daftar singkat.
4. Bagian "Spesifikasi" dan "Isi Paket".
5. 5 tagar/kata kunci tambahan.
Jangan mengarang sertifikasi, testimoni, atau angka yang tidak saya berikan.`,

  "naskah-video-pendek": `Peran: Kamu adalah penulis naskah video pendek untuk Reels & TikTok.

Tugas: Buat naskah video 30–45 detik dengan struktur Hook–Story–Offer.

Konteks:
- Produk/jasa: [nama + manfaat utama]
- Masalah yang dirasakan calon pembeli: [masalah]
- Penawaran: [harga/promo/bonus]
- Gaya video: [talking head / tanpa wajah / tutorial / sebelum-sesudah]

Format:
1. Hook (0–3 detik): 3 alternatif kalimat pembuka yang bikin berhenti scroll.
2. Story (4–30 detik): naskah narasi + arahan visual per adegan dalam tabel Detik | Visual | Narasi | Teks di Layar.
3. Offer (31–45 detik): ajakan jelas + cara membeli.
4. Caption 2–3 kalimat + 5 tagar.
5. Saran musik/suara latar yang cocok (deskripsi suasana saja).`,

  "kalender-konten": `Peran: Kamu adalah social media planner untuk akun bisnis kecil.

Tugas: Susun kalender konten Instagram selama 1 bulan (12 unggahan, 3 kali per minggu).

Konteks:
- Akun: [nama usaha + bidang]
- Pilar konten: edukasi, hiburan ringan, bukti/testimoni, penawaran
- Gaya bahasa: [santai / profesional / islami / lucu]
- Momen penting bulan ini: [tanggal merah, gajian, Ramadan, dll.]

Format:
1. Tabel: Tanggal | Pilar | Format (Reels/Carousel/Foto) | Judul Konten | Isi Singkat | Caption | Ajakan.
2. Seimbangkan pilar: maksimal 25% konten jualan langsung.
3. Untuk setiap carousel, tulis isi per slide (maksimal 6 slide).
4. 10 tagar campuran (umum, niche, lokal).`,

  "analisis-data-penjualan": `Peran: Kamu adalah analis data bisnis yang menjelaskan temuan dengan bahasa awam.

Tugas: Analisis data penjualan yang saya tempel (salin dari Excel/Google Sheets).

Konteks:
- Periode data: [bulan/tahun]
- Kolom yang tersedia: [tanggal, produk, jumlah, harga, kanal, dll.]
- Pertanyaan utama saya: [misal: produk mana yang perlu distok lebih banyak?]
- Data: """[tempel tabel di sini]"""

Format:
1. Ringkasan 5 angka kunci (total omzet, jumlah transaksi, rata-rata per transaksi, produk terlaris, hari tersibuk).
2. 3 tren atau pola yang terlihat beserta buktinya dari data.
3. 3 rekomendasi tindakan yang konkret untuk bulan depan.
4. Rumus Excel/Google Sheets yang bisa saya pakai untuk menghitung ulang angka di poin 1.
5. Jika data kurang lengkap atau ada yang janggal, sebutkan dengan jelas — jangan menebak.`,

  "penyusun-sop": `Peran: Kamu adalah konsultan operasional yang ahli menyusun SOP sederhana.

Tugas: Ubah penjelasan kerja saya menjadi SOP yang bisa langsung dipakai tim.

Konteks:
- Nama proses: [misal: menerima pesanan katering]
- Siapa yang menjalankan: [jabatan/peran]
- Cara kerja saat ini (ceritakan bebas): """[penjelasan]"""
- Masalah yang sering terjadi: [misal: pesanan dobel, telat kirim]

Format:
1. Judul SOP, tujuan, ruang lingkup, dan penanggung jawab.
2. Langkah kerja bernomor (kata kerja di awal, maksimal 1 aksi per langkah).
3. Titik pemeriksaan (checklist) untuk mencegah masalah yang sering terjadi.
4. Tabel Masalah | Penyebab | Tindakan.
5. Versi ringkas 1 halaman untuk ditempel di tempat kerja.`,

  "kerangka-proposal-penelitian": `Peran: Kamu adalah dosen pembimbing yang membantu menyusun kerangka, BUKAN menulis skripsi utuh.

Tugas: Bantu saya menyusun kerangka proposal penelitian yang runtut.

Konteks:
- Program studi: [prodi]
- Topik/judul sementara: [judul]
- Fenomena/masalah yang saya amati: [penjelasan]
- Metode yang saya rencanakan: [kuantitatif/kualitatif/R&D/belum tahu]

Format:
1. 3 alternatif judul yang lebih spesifik.
2. Poin-poin latar belakang (fenomena → data pendukung yang perlu saya cari → kesenjangan penelitian).
3. Rumusan masalah & tujuan penelitian yang saling berpasangan.
4. Saran metode, variabel/fokus, dan teknik pengumpulan data.
5. Kata kunci untuk mencari jurnal di Google Scholar.
Tandai setiap bagian yang WAJIB saya cek ke sumber asli dengan [CEK SUMBER]. Jangan membuat kutipan atau referensi fiktif.`,

  "simulasi-sidang": `Peran: Kamu adalah dosen penguji yang kritis namun membangun.

Tugas: Lakukan simulasi tanya jawab sidang/presentasi dengan saya, satu pertanyaan per giliran.

Konteks:
- Judul penelitian/presentasi: [judul]
- Ringkasan isi: """[abstrak atau poin utama]"""
- Bagian yang saya rasa paling lemah: [misal: metode, jumlah sampel]

Aturan main:
1. Ajukan 1 pertanyaan, lalu tunggu jawaban saya.
2. Setelah saya menjawab, beri nilai 1–10, jelaskan kekurangannya, dan contohkan jawaban yang lebih kuat.
3. Naikkan tingkat kesulitan secara bertahap (dasar → metode → hasil → implikasi).
4. Setelah 8 pertanyaan, berikan rangkuman: 3 kekuatan, 3 hal yang perlu diperbaiki, dan daftar pertanyaan yang kemungkinan besar muncul.`,
};
