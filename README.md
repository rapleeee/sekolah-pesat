# Sekolah Pesat – Website & Admin Dashboard

Aplikasi web Sekolah Pesat dibangun dengan [Next.js](https://nextjs.org) menggunakan App Router.
Project ini mencakup landing page publik, form PPDB online, serta dashboard admin
untuk mengelola berita dan agenda sekolah.

## Fitur Utama

- Landing page dengan section:
  - Hero dan highlight program SMP/SMA/SMK Pesat
  - Life at Pesat
  - News & Agenda
- Kalender agenda di landing:
  - Menampilkan bulan berjalan dengan tanggal yang sesuai kalender asli
  - Bisa pindah bulan ke belakang dan ke depan (otomatis mengikuti tahun, bisa sampai tahun depan dan seterusnya)
  - Hari yang memiliki agenda akan di-highlight
  - Daftar agenda di bawah kalender otomatis mengikuti bulan yang sedang dipilih
  - Seluruh data agenda dikelola oleh admin melalui dashboard
- Form PPDB online:
  - Form pendaftaran calon siswa baru dengan beberapa tahap pengisian
  - Statistik singkat jumlah pendaftar dan kuota
- Dashboard admin:
  - Manajemen berita (News)
  - Manajemen agenda (Events) yang terhubung ke kalender di landing
  - Manajemen data PPDB (draft dan pendaftar)

## Menjalankan Secara Lokal

1. Install dependencies:

```bash
npm install
```

2. Jalankan development server:

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

Landing dan kalender publik bisa dilihat tanpa login. Untuk mengakses dashboard admin
gunakan route `/admin` (detail akun dan konfigurasi auth mengikuti setup internal Anda).
