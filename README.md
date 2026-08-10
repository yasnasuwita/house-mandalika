# 🏡 Casa de Mandalika

Aplikasi manajemen rumah &amp; rumah tangga untuk berdua — diakses lewat 1 link + PIN bersama.

6 modul dalam satu dashboard:
- **Ringkasan** — kartu ringkasan & daftar yang perlu perhatian
- **Keuangan** — catat transaksi, budget per kategori
- **Laporan Keuangan** — grafik sebaran kategori, breakdown per orang, riwayat bulanan
- **Maintenance** — item rutin (dengan jatuh tempo otomatis) & adhoc
- **Agenda** — kalender bulanan, gabung otomatis dengan jadwal maintenance
- **Link Penting** — tautan/info penting dikelompokkan per kategori

Setiap item maintenance & agenda punya tombol **🔔 Tambah ke Google Calendar** — ini
membuka halaman "quick add" Google Calendar di HP kamu, jadi reminder & notifikasi
push akan muncul lewat aplikasi Google Calendar masing-masing (tidak perlu login/OAuth
apa pun di aplikasi ini).

## Tumpukan Teknologi

- **Next.js 14 (App Router)** + TypeScript + Tailwind CSS
- **PostgreSQL** lewat package `pg` — kompatibel dengan **Vercel Postgres (Neon)**,
  Supabase, atau Postgres manapun. Skema tabel dibuat **otomatis** saat pertama kali
  dipakai (tidak perlu jalankan migrasi manual).
- Autentikasi PIN sederhana (cookie), cukup untuk link yang hanya dibagikan berdua.

---

## Setup — Langkah demi Langkah (± 10 menit)

### 1. Push kode ke GitHub
Kode ini sudah ada di repo GitHub kamu. Pastikan branch yang berisi kode ini sudah
di-push (`git push`).

### 2. Import project ke Vercel
1. Buka [vercel.com/new](https://vercel.com/new)
2. Pilih repo **house-mandalika** dari GitHub
3. Framework Preset otomatis terdeteksi **Next.js** — biarkan default, klik **Deploy**
   (deploy pertama ini akan gagal/error karena env var belum diisi — tidak apa-apa,
   lanjut ke langkah berikutnya)

### 3. Tambahkan database (Vercel Postgres via Neon)
1. Di dashboard project Vercel kamu, buka tab **Storage**
2. Klik **Create Database** → pilih **Postgres** (Neon) → pilih paket **Free**
3. Setelah dibuat, klik **Connect** dan hubungkan ke project ini
4. Vercel akan **otomatis mengisi** environment variable `POSTGRES_URL` (dan
   variabel Postgres lainnya) ke project kamu — tidak perlu copy-paste manual

### 4. Set PIN bersama
1. Di dashboard project → **Settings** → **Environment Variables**
2. Tambahkan variabel:
   - **Key**: `APP_PIN`
   - **Value**: PIN pilihan kamu berdua, contoh `246810` (bebas angka/huruf)
   - **Environment**: centang Production, Preview, dan Development
3. Klik **Save**

### 5. Deploy ulang
1. Buka tab **Deployments** → klik titik tiga (`...`) pada deployment terakhir →
   **Redeploy**
2. Tunggu sampai selesai (biasanya < 1 menit)
3. Buka URL project kamu (misalnya `https://house-mandalika.vercel.app`) — akan
   diarahkan ke halaman PIN. Masukkan PIN yang tadi kamu set. Tabel database akan
   otomatis dibuat saat pertama kali halaman diakses.

### 6. Bagikan ke suami
Kirim link Vercel + PIN yang sama ke suami lewat WhatsApp/apapun. Kalian berdua
memakai link & PIN yang sama, dari HP masing-masing.

---

## Environment Variables

| Nama | Wajib? | Keterangan |
|---|---|---|
| `APP_PIN` | Ya | PIN bersama untuk masuk ke aplikasi |
| `POSTGRES_URL` | Ya | Diisi otomatis oleh Vercel saat kamu connect Postgres (langkah 3) |

Lihat `.env.example` untuk referensi saat menjalankan di lokal.

## Menjalankan di Lokal (opsional)

```bash
npm install
cp .env.example .env
# isi APP_PIN dan POSTGRES_URL di file .env (bisa pakai Postgres lokal atau Neon)
npm run dev
```

## Catatan

- Proteksi PIN ini sengaja dibuat sederhana (cookie 180 hari) — cocok untuk link
  yang hanya dibagikan berdua, bukan untuk data yang sangat sensitif.
- Reminder Google Calendar bekerja lewat link "tambah event" bawaan Google — setiap
  orang menambahkan event ke kalender masing-masing, jadi notifikasi & reminder-nya
  mengikuti pengaturan Google Calendar di HP masing-masing.
