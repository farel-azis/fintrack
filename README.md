# FINTRACK - Aplikasi Keuangan Pribadi

Proyek Akhir Pemrograman Website (HTML5, CSS3, Vanilla JavaScript).

## 1. Deskripsi
FINTRACK membantu mencatat pemasukan dan pengeluaran, mengatur anggaran per kategori, melihat laporan, dan memantau target tabungan. Desain mengikuti mockup Figma.

Akun contoh: `nadia.putri@mahasiswa.id` / `fintrack2026`.

## 2. Struktur Folder
```
fintrack/
├── index.html        (Dashboard)
├── login.html        (Masuk)
├── daftar.html       (Daftar)
├── transaksi.html
├── anggaran.html
├── laporan.html
├── target.html
├── pengaturan.html
├── css/style.css
├── js/script.js
└── assets/
```

## 3. Screenshot
Tempel di sini: wireframe/mockup Figma, tampilan Desktop, dan tampilan Mobile.

## 4. Cara Kerja Fitur JavaScript
- **Masuk, daftar, keluar**: akun dan sesi disimpan di localStorage. "Ingat saya" memakai localStorage, jika tidak dicentang memakai sessionStorage. Halaman aplikasi dijaga, tanpa sesi diarahkan ke login.html. Tombol Keluar ada di sidebar dan halaman Pengaturan.
- **Sidebar interaktif**: di desktop sidebar mengecil menjadi ikon saat kursor masuk ke panel utama dan melebar saat kursor kembali ke sidebar. Di mobile sidebar berupa rel ikon; tombol menu membukanya, dan menyentuh panel utama menutupnya.
- **Data per akun**: transaksi, anggaran, target, dan pengaturan disimpan di localStorage dengan kunci `fintrack.data.<id akun>`.
- **Transaksi**: tambah lewat formulir (validasi nama, tanggal, nominal), hapus dengan konfirmasi, pencarian real-time, filter jenis dan kategori.
- **Dashboard**: saldo, ringkasan, skor kesehatan keuangan, insight, grafik batang 6 bulan, dan transaksi terbaru dihitung dari data.
- **Anggaran**: persentase pemakaian dihitung dari transaksi, peringatan saat 90% ke atas, simulasi penghematan dengan slider, dan Buat Anggaran untuk menambah atau mengubah batas kategori.
- **Laporan**: tombol Harian/Mingguan/Bulanan mengubah grafik garis (SVG), kartu ringkasan dan analisis kebiasaan dihitung otomatis, Ekspor Laporan menghasilkan berkas CSV.
- **Target Tabungan**: simulator tabungan per bulan/minggu/hari, tambah target, dan Tambah Tabungan yang memotong saldo.
- **Pengaturan**: ubah profil dan kata sandi, notifikasi anggaran dan pengingat harian, reset data keuangan.
