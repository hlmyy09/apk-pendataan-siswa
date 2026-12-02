# Aplikasi Pendataan Kondisi dan Dukungan Siswa

## 1. Deskripsi Aplikasi

Aplikasi Pendataan Kondisi dan Dukungan Siswa merupakan aplikasi berbasis web yang digunakan untuk mengelola informasi kondisi siswa dan kebutuhan pendampingan di sekolah.

Aplikasi dibuat menggunakan Node.js, Express.js, dan MySQL.

## 2. Teknologi yang Digunakan

- Node.js
- Express.js
- MySQL
- HTML
- CSS
- JavaScript
- bcrypt
- ExcelJS

## 3. Fitur Aplikasi

### Siswa
- Login dan logout.
- Mengisi formulir pendataan siswa.
- Mengubah data pengajuan.
- Melihat status pengajuan.
- Melihat pesan dari petugas.

### Petugas
- Login dan logout.
- Melihat daftar dan informasi pengajuan siswa.
- Mengubah status pengajuan.
- Memberikan pesan kepada siswa.
- Menambahkan catatan internal.
- Melihat statistik pengajuan.
- Mengunduh laporan dalam format Excel.
- Melihat riwayat aktivitas.

## 4. Keamanan Aplikasi

- Password disimpan menggunakan hash bcrypt.
- Siswa hanya dapat melihat data miliknya sendiri.
- Catatan internal hanya dapat dilihat oleh petugas.
- Halaman petugas dilindungi menggunakan middleware berdasarkan role.
- Query database menggunakan parameter `?`.
- Aktivitas login, melihat, mengubah, dan ekspor dicatat dalam audit log.

## 5. Struktur Database

Database yang digunakan bernama `pendataan_siswa` dan memiliki tiga tabel:

1. `users` — menyimpan akun siswa dan petugas.
2. `pengajuan` — menyimpan data pendataan siswa.
3. `audit_log` — menyimpan riwayat aktivitas pengguna.

Struktur database tersedia dalam file `skema.sql`.

## 6. Cara Menjalankan Aplikasi

1. Pastikan Node.js dan MySQL sudah terpasang.
2. Jalankan MySQL.
3. Buat database menggunakan file `skema.sql`.
4. Sesuaikan konfigurasi database pada file `db.js`.
5. Buka terminal pada folder proyek.
6. Jalankan perintah:

   `npm install`

7. Jalankan seed untuk membuat akun demo:

   `node seed.js`

   Seed cukup dijalankan satu kali pada database yang masih kosong.

8. Jalankan aplikasi:

   `node app.js`

9. Buka browser dan akses:

   `http://localhost:3001`

## 7. Akun Demo

| Role | Username | Password |
|---|---|---|
| Siswa | siswa1 | siswa123 |
| Siswa | siswa2 | siswa123 |
| Petugas | petugas1 | petugas123 |

Akun tersebut digunakan untuk keperluan pengujian dan demonstrasi aplikasi.

## 8. Penutup

Aplikasi ini dibuat sebagai bagian dari Uji Asesmen Kelas Industri Kelas XI RPL Tahun Pelajaran 2026/2027.