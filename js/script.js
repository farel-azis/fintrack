/* ==========================================================
   FINTRACK - script.js (Vanilla JavaScript)
   Daftar isi:
   [1] Konstanta & utilitas        [7] Halaman Dashboard
   [2] Ikon SVG                    [8] Halaman Transaksi
   [3] Akun & sesi (localStorage)  [9] Halaman Anggaran
   [4] Data contoh & penyimpanan   [10] Halaman Laporan
   [5] Perhitungan keuangan        [11] Halaman Target Tabungan
   [6] Kerangka (sidebar, dialog)  [12] Halaman Pengaturan
                                   [13] Halaman Masuk / Daftar
   ========================================================== */
'use strict';

/* ---------- [1] Konstanta & utilitas ---------- */
const HALAMAN = document.body.dataset.halaman;
const KUNCI_PENGGUNA = 'fintrack.pengguna';
const KUNCI_SESI = 'fintrack.sesi';
const KUNCI_DATA = 'fintrack.data.';
const KUNCI_PENGINGAT = 'fintrack.pengingat.';
const BULAN_PANJANG = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];
const BULAN_SINGKAT = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
const URUTAN = ['pertama', 'kedua', 'ketiga', 'keempat', 'kelima'];
const KATEGORI_MASUK = 'Pemasukan';
const KATEGORI_BAWAAN = ['Makanan dan Minuman', 'Transportasi', 'Pendidikan', 'Hiburan', 'Kesehatan', 'Lainnya'];
const BATAS_NOMINAL = 1000000000;
const AMBANG_PERINGATAN = 85;

const $ = (pemilih, akar = document) => akar.querySelector(pemilih);
const $$ = (pemilih, akar = document) => [...akar.querySelectorAll(pemilih)];

const pad = (n) => String(n).padStart(2, '0');
const isoTanggal = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const hariIni = () => isoTanggal(new Date());
const BULAN_AKTIF = hariIni().slice(0, 7);

function geserBulan(ym, selisih) {
    const [t, b] = ym.split('-').map(Number);
    const d = new Date(t, b - 1 + selisih, 1);
    return `${d.getFullYear()}-${pad(d.getMonth() + 1)}`;
}

const labelBulan = (ym) => `${BULAN_PANJANG[Number(ym.slice(5, 7)) - 1]} ${ym.slice(0, 4)}`;
const bulanSingkat = (ym) => BULAN_SINGKAT[Number(ym.slice(5, 7)) - 1];
const tanggalPendek = (iso) => `${Number(iso.slice(8, 10))} ${BULAN_SINGKAT[Number(iso.slice(5, 7)) - 1]}`;
const mingguKe = (iso) => Math.min(5, Math.floor((Number(iso.slice(8, 10)) - 1) / 7) + 1);

function rp(angka) {
    const bulat = Math.round(Math.abs(angka));
    return 'Rp' + String(bulat).replace(/\B(?=(\d{3})+(?!\d))/g, '.');
}
const rpTanda = (angka, jenis) => (jenis === 'masuk' ? '+' : '-') + rp(angka);
const persenKoma = (angka) => `${(Math.round(angka * 10) / 10).toString().replace('.', ',')}%`;
const jumlah = (daftar, ambil = (x) => x) => daftar.reduce((total, x) => total + ambil(x), 0);

function esc(teks) {
    return String(teks).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

const buatId = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6);

function bacaJSON(penyimpanan, kunci) {
    try {
        return JSON.parse(penyimpanan.getItem(kunci));
    } catch (galat) {
        return null;
    }
}

function isi(nama, teks) {
    $$(`[data-isi="${nama}"]`).forEach((el) => { el.textContent = teks; });
}

let waktuToast;
function tampilkanToast(pesan) {
    const toast = $('#toast');
    if (!toast) return;
    toast.textContent = pesan;
    toast.hidden = false;
    clearTimeout(waktuToast);
    waktuToast = setTimeout(() => { toast.hidden = true; }, 3600);
}

/* ---------- [2] Ikon SVG ---------- */
const IKON = {
    wallet: '<path d="M19 7V4a1 1 0 0 0-1-1H5a2 2 0 0 0 0 4h15a1 1 0 0 1 1 1v4h-3a2 2 0 0 0 0 4h3a1 1 0 0 0 1-1v-2a1 1 0 0 0-1-1"/><path d="M3 5v14a2 2 0 0 0 2 2h15a1 1 0 0 0 1-1v-4"/>',
    dashboard: '<rect x="3" y="3" width="7" height="9" rx="1"/><rect x="14" y="3" width="7" height="5" rx="1"/><rect x="14" y="12" width="7" height="9" rx="1"/><rect x="3" y="16" width="7" height="5" rx="1"/>',
    receipt: '<path d="M4 2v20l2-1 2 1 2-1 2 1 2-1 2 1 2-1 2 1V2l-2 1-2-1-2 1-2-1-2 1-2-1-2 1Z"/><path d="M14 8H8"/><path d="M16 12H8"/><path d="M13 16H8"/>',
    pie: '<circle cx="12" cy="12" r="9"/><path class="isi" d="M12 3a9 9 0 0 0 0 18z"/>',
    bars: '<rect class="isi" x="4" y="12" width="4" height="8" rx="1"/><rect class="isi" x="10" y="4" width="4" height="16" rx="1"/><rect class="isi" x="16" y="9" width="4" height="11" rx="1"/>',
    piggy: '<path d="M19 5c-1.5 0-2.8 1.4-3 2-3.5-1.5-11-.3-11 5 0 1.8 0 3 2 4.5V20h4v-2h3v2h4v-4c1-.5 1.7-1 2-2h2v-4h-2c0-1-.5-1.5-1-2V5z"/><path d="M2 9v1c0 1.1.9 2 2 2h1"/><path d="M16 11h.01"/>',
    gear: '<path d="M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.1a2 2 0 0 1 1 1.72v.51a2 2 0 0 1-1 1.74l-.15.09a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73.73l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.73l.43-.25a2 2 0 0 1 2 0l.15.08a2 2 0 0 0 2.73-.73l.22-.39a2 2 0 0 0-.73-2.73l-.15-.08a2 2 0 0 1-1-1.74v-.5a2 2 0 0 1 1-1.74l.15-.09a2 2 0 0 0 .73-2.73l-.22-.38a2 2 0 0 0-2.73-.73l-.15.08a2 2 0 0 1-2 0l-.43-.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2z"/><circle class="isi" cx="12" cy="12" r="3"/>',
    logout: '<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><path d="m16 17 5-5-5-5"/><path d="M21 12H9"/>',
    mail: '<rect x="2" y="4" width="20" height="16" rx="2"/><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"/>',
    lock: '<rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/>',
    eye: '<path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z"/><circle cx="12" cy="12" r="3"/>',
    eyeOff: '<path d="M9.88 9.88a3 3 0 1 0 4.24 4.24"/><path d="M10.73 5.08A10.43 10.43 0 0 1 12 5c7 0 10 7 10 7a13.16 13.16 0 0 1-1.67 2.68"/><path d="M6.61 6.61A13.53 13.53 0 0 0 2 12s3 7 10 7a9.74 9.74 0 0 0 5.39-1.61"/><path d="m2 2 20 20"/>',
    shield: '<path d="M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z"/><path d="m9 12 2 2 4-4"/>',
    arrowRight: '<path d="M5 12h14"/><path d="m12 5 7 7-7 7"/>',
    plusCircle: '<circle cx="12" cy="12" r="10"/><path d="M8 12h8"/><path d="M12 8v8"/>',
    search: '<circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/>',
    chevronDown: '<path d="m6 9 6 6 6-6"/>',
    trash: '<path d="M3 6h18"/><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"/><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"/>',
    arrowDown: '<path d="M12 5v14"/><path d="m19 12-7 7-7-7"/>',
    arrowUp: '<path d="m5 12 7-7 7 7"/><path d="M12 19V5"/>',
    utensils: '<path d="M3 2v7c0 1.1.9 2 2 2h4a2 2 0 0 0 2-2V2"/><path d="M7 2v20"/><path d="M21 15V2a5 5 0 0 0-5 5v6c0 1.1.9 2 2 2h3Zm0 0v7"/>',
    trendUp: '<path d="m22 7-8.5 8.5-5-5L2 17"/><path d="M16 7h6v6"/>',
    coffee: '<path d="M10 2v2"/><path d="M14 2v2"/><path d="M16 8a1 1 0 0 1 1 1v8a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4V9a1 1 0 0 1 1-1h14a4 4 0 1 1 0 8h-1"/><path d="M6 2v2"/>',
    lightbulb: '<path d="M15 14c.2-1 .7-1.7 1.5-2.5 1-.9 1.5-2.2 1.5-3.5A6 6 0 0 0 6 8c0 1 .2 2.2 1.5 3.5.7.7 1.3 1.5 1.5 2.5"/><path d="M9 18h6"/><path d="M10 22h4"/>',
    upload: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><path d="m17 8-5-5-5 5"/><path d="M12 3v12"/>',
    refresh: '<path d="M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8"/><path d="M21 3v5h-5"/><path d="M21 12a9 9 0 0 1-9 9 9.75 9.75 0 0 1-6.74-2.74L3 16"/><path d="M8 16H3v5"/>',
    check: '<path d="M20 6 9 17l-5-5"/>',
    menu: '<path d="M4 6h16"/><path d="M4 12h16"/><path d="M4 18h16"/>',
    close: '<path d="M18 6 6 18"/><path d="m6 6 12 12"/>',
    mascot: '<rect x="4" y="7" width="16" height="12" rx="4"/><path d="M12 7V4"/><circle class="isi" cx="9" cy="13" r="1.2"/><circle class="isi" cx="15" cy="13" r="1.2"/>'
};

function pasangIkon(akar = document) {
    $$('[data-icon]', akar).forEach((el) => {
        el.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true">${IKON[el.dataset.icon] || ''}</svg>`;
    });
}

/* ---------- [3] Akun & sesi ---------- */
async function hashSandi(sandi) {
    const teks = `fintrack:${sandi}`;
    if (window.crypto && crypto.subtle) {
        const buffer = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(teks));
        return [...new Uint8Array(buffer)].map((b) => b.toString(16).padStart(2, '0')).join('');
    }
    let h = 5381;
    for (const huruf of teks) h = ((h << 5) + h + huruf.charCodeAt(0)) | 0;
    return `x${h}`;
}

const bacaPengguna = () => bacaJSON(localStorage, KUNCI_PENGGUNA) || [];
const simpanPengguna = (daftar) => localStorage.setItem(KUNCI_PENGGUNA, JSON.stringify(daftar));
const bacaSesi = () => bacaJSON(localStorage, KUNCI_SESI) || bacaJSON(sessionStorage, KUNCI_SESI);

function simpanSesi(pengguna, ingat) {
    const sesi = { id: pengguna.id, nama: pengguna.nama, email: pengguna.email };
    localStorage.removeItem(KUNCI_SESI);
    sessionStorage.removeItem(KUNCI_SESI);
    (ingat ? localStorage : sessionStorage).setItem(KUNCI_SESI, JSON.stringify(sesi));
}

function perbaruiSesi(pengguna) {
    const penyimpanan = localStorage.getItem(KUNCI_SESI) ? localStorage : sessionStorage;
    penyimpanan.setItem(KUNCI_SESI, JSON.stringify({ id: pengguna.id, nama: pengguna.nama, email: pengguna.email }));
}

function keluarAkun() {
    localStorage.removeItem(KUNCI_SESI);
    sessionStorage.removeItem(KUNCI_SESI);
    location.replace('login.html');
}

async function siapkanAkunContoh() {
    const daftar = bacaPengguna();
    if (daftar.some((p) => p.id === 'demo')) return;
    daftar.push({ id: 'demo', nama: 'Nadia Putri', email: 'nadia.putri@mahasiswa.id', sandi: await hashSandi('fintrack2026') });
    simpanPengguna(daftar);
}

/* ---------- [4] Data contoh & penyimpanan ---------- */
let SESI = null;
let data = null;

function dataKosong() {
    return {
        saldoAwal: 0, tabungan: 0, tabunganBulanLalu: 0,
        transaksi: [], anggaran: [], target: [], riwayat: {}, kategoriBulanLalu: {},
        pengaturan: { peringatan: true, pengingat: true }
    };
}

function dataContoh() {
    const tgl = (hari) => `${BULAN_AKTIF}-${pad(hari)}`;
    const t = (hari, nama, catatan, jenis, kategori, nominal) => ({ id: buatId(), tanggal: tgl(hari), nama, catatan, jenis, kategori, nominal });
    const riwayat = {};
    [[3000000, 2200000], [3200000, 2000000], [2900000, 2550000], [3450000, 2200000], [3300000, 2000000]].forEach(([masuk, keluar], i) => {
        riwayat[geserBulan(BULAN_AKTIF, i - 5)] = { masuk, keluar };
    });
    return {
        saldoAwal: 3300000, tabungan: 3300000, tabunganBulanLalu: 2850000,
        transaksi: [
            t(15, 'Kopi Susu & Roti Bakar', 'Nugas pagi di kafe kampus', 'keluar', 'Makanan dan Minuman', 38000),
            t(13, 'Honor Proyek Desain Poster', 'Desain acara himpunan', 'masuk', KATEGORI_MASUK, 1200000),
            t(12, 'Isi Saldo Kartu TransJakarta', 'Transportasi mingguan', 'keluar', 'Transportasi', 100000),
            t(11, 'Ojek Online Pulang Malam', 'Pulang dari kerja kelompok', 'keluar', 'Transportasi', 140000),
            t(11, 'Langganan Streaming', 'Paket bulanan', 'keluar', 'Hiburan', 75000),
            t(10, 'Beli Buku Referensi Kuliah', 'Metode Riset Desain', 'keluar', 'Pendidikan', 145000),
            t(10, 'Main Bareng Teman', 'Patungan makan dan permainan', 'keluar', 'Hiburan', 250000),
            t(9, 'Belanja Kebutuhan Dapur', 'Stok bahan makanan kos', 'keluar', 'Makanan dan Minuman', 312000),
            t(9, 'Pesan Antar Makanan', 'Makan malam saat lembur tugas', 'keluar', 'Makanan dan Minuman', 300000),
            t(8, 'Nonton Bioskop Akhir Pekan', 'Hiburan bareng teman', 'keluar', 'Hiburan', 65000),
            t(6, 'Alat Gambar Desain', 'Pensil warna dan kertas sketsa', 'keluar', 'Pendidikan', 120000),
            t(5, 'Bensin Motor', 'Isi bensin mingguan', 'keluar', 'Transportasi', 150000),
            t(4, 'Makan Siang Kantin Kampus', 'Makan siang selama seminggu', 'keluar', 'Makanan dan Minuman', 170000),
            t(3, 'Cetak dan Jilid Tugas', 'Laporan praktikum', 'keluar', 'Pendidikan', 85000),
            t(1, 'Uang Saku Bulanan', 'Transfer awal bulan', 'masuk', KATEGORI_MASUK, 2300000)
        ],
        anggaran: [
            { kategori: 'Makanan dan Minuman', batas: 900000 },
            { kategori: 'Transportasi', batas: 500000 },
            { kategori: 'Pendidikan', batas: 500000 },
            { kategori: 'Hiburan', batas: 400000 },
            { kategori: 'Kesehatan', batas: 100000 },
            { kategori: 'Lainnya', batas: 100000 }
        ],
        target: [
            { id: buatId(), nama: 'Beli Laptop', nominal: 9000000, terkumpul: 5400000, tenggat: '2027-08' },
            { id: buatId(), nama: 'Dana Darurat', nominal: 5000000, terkumpul: 3250000, tenggat: '2027-05' },
            { id: buatId(), nama: 'Dana Liburan', nominal: 2500000, terkumpul: 2500000, tenggat: BULAN_AKTIF }
        ],
        riwayat,
        kategoriBulanLalu: { 'Makanan dan Minuman': 760000, Transportasi: 400000, Pendidikan: 330000, Hiburan: 510000 },
        pengaturan: { peringatan: true, pengingat: true }
    };
}

function muatData() {
    const tersimpan = bacaJSON(localStorage, KUNCI_DATA + SESI.id);
    data = tersimpan || (SESI.id === 'demo' ? dataContoh() : dataKosong());
    data.pengaturan = Object.assign({ peringatan: true, pengingat: true }, data.pengaturan);
    if (!tersimpan) simpanData();
}

function simpanData() {
    localStorage.setItem(KUNCI_DATA + SESI.id, JSON.stringify(data));
}

/* ---------- [5] Perhitungan keuangan ---------- */
const urutTerbaru = (daftar) => [...daftar].sort((a, b) => b.tanggal.localeCompare(a.tanggal));
const jumlahJenis = (daftar, jenis) => jumlah(daftar.filter((t) => t.jenis === jenis), (t) => t.nominal);
const transaksiBulan = (ym) => data.transaksi.filter((t) => t.tanggal.slice(0, 7) === ym);

function totalBulan(ym) {
    const arsip = data.riwayat[ym] || { masuk: 0, keluar: 0 };
    const daftar = transaksiBulan(ym);
    return { masuk: arsip.masuk + jumlahJenis(daftar, 'masuk'), keluar: arsip.keluar + jumlahJenis(daftar, 'keluar') };
}

function daftarKategori() {
    const semua = new Set([...KATEGORI_BAWAAN, ...data.anggaran.map((a) => a.kategori)]);
    data.transaksi.forEach((t) => { if (t.jenis === 'keluar') semua.add(t.kategori); });
    return [...semua];
}

function hitung() {
    const bulanIni = transaksiBulan(BULAN_AKTIF);
    const masuk = jumlahJenis(bulanIni, 'masuk');
    const keluar = jumlahJenis(bulanIni, 'keluar');
    const pengeluaran = bulanIni.filter((t) => t.jenis === 'keluar');
    const perKategori = {};
    const jumlahKategori = {};
    pengeluaran.forEach((t) => {
        perKategori[t.kategori] = (perKategori[t.kategori] || 0) + t.nominal;
        jumlahKategori[t.kategori] = (jumlahKategori[t.kategori] || 0) + 1;
    });
    const saldo = data.saldoAwal + jumlahJenis(data.transaksi, 'masuk') - jumlahJenis(data.transaksi, 'keluar');
    const anggaran = data.anggaran.map((a) => {
        const terpakai = perKategori[a.kategori] || 0;
        return { ...a, terpakai, sisa: a.batas - terpakai, persen: a.batas > 0 ? (terpakai / a.batas) * 100 : 0 };
    });
    const totalBatas = jumlah(anggaran, (a) => a.batas);
    const totalTerpakai = jumlah(anggaran, (a) => a.terpakai);
    const rasio = masuk > 0 ? (keluar / masuk) * 100 : (keluar > 0 ? 100 : 0);
    const kepatuhan = anggaran.length
        ? jumlah(anggaran, (a) => Math.max(0, 100 - 4 * Math.max(0, a.persen - 85))) / anggaran.length
        : 100;
    const skorRasio = Math.min(100, Math.max(0, 100 - Math.max(0, rasio - 40) * 1.5));
    const adaData = bulanIni.length > 0;
    const skor = adaData ? Math.round((kepatuhan + skorRasio) / 2) : 0;
    const kategoriTerbesar = Object.entries(perKategori).sort((a, b) => b[1] - a[1])[0] || null;
    const kategoriSering = Object.entries(jumlahKategori).sort((a, b) => b[1] - a[1] || perKategori[b[0]] - perKategori[a[0]])[0] || null;
    return {
        bulanIni, masuk, keluar, saldo, perKategori, anggaran, totalBatas, totalTerpakai,
        rasio, kepatuhan, skor, adaData, kategoriTerbesar, kategoriSering, bersih: masuk - keluar
    };
}

function levelSkor(skor, adaData) {
    if (!adaData) return { label: 'Belum Ada Data', kalimat: 'Catat transaksi pertamamu untuk melihat skor.', catatan: 'Catat transaksi pertamamu untuk memulai.' };
    if (skor >= 90) return { label: 'Sangat Sehat', kalimat: 'Luar biasa, kondisi keuanganmu sangat sehat! Pertahankan ya.', catatan: 'Keuanganmu sangat sehat! Pertahankan ya.' };
    if (skor >= 75) return { label: 'Cukup Sehat', kalimat: 'Wah, kondisi keuanganmu cukup sehat! Pertahankan kebiasaan baikmu.', catatan: 'Keuanganmu cukup sehat! Terus jaga ritmenya.' };
    if (skor >= 50) return { label: 'Perlu Perhatian', kalimat: 'Kondisi keuanganmu perlu perhatian. Coba kurangi pengeluaran yang tidak mendesak.', catatan: 'Keuanganmu perlu perhatian. Cek anggaranmu.' };
    return { label: 'Perlu Dibenahi', kalimat: 'Kondisi keuanganmu perlu dibenahi. Mulai dari menekan pengeluaran terbesar.', catatan: 'Keuanganmu perlu dibenahi. Mulai dari yang kecil.' };
}

function pengeluaranPerMinggu() {
    const hasil = [0, 0, 0, 0, 0];
    data.transaksi.filter((t) => t.jenis === 'keluar' && t.tanggal.slice(0, 7) === BULAN_AKTIF)
        .forEach((t) => { hasil[mingguKe(t.tanggal) - 1] += t.nominal; });
    return hasil;
}

/* ---------- [6] Kerangka halaman (sidebar, dialog, validasi) ---------- */
function tampilkanGalat(input, pesan) {
    const bidang = input.closest('.field');
    bidang.classList.add('is-error');
    bidang.querySelector('.field__error').textContent = pesan;
    input.setAttribute('aria-invalid', 'true');
    return false;
}

function bersihkanGalat(form) {
    $$('.field', form).forEach((bidang) => {
        bidang.classList.remove('is-error');
        const pesan = $('.field__error', bidang);
        if (pesan) pesan.textContent = '';
    });
    $$('[aria-invalid]', form).forEach((el) => el.removeAttribute('aria-invalid'));
    const pesanForm = $('.form__pesan', form);
    if (pesanForm) pesanForm.textContent = '';
}

function ambilAngka(input) {
    const nilai = input.value.trim();
    return nilai === '' ? NaN : Number(nilai);
}

function nominalValid(input, { boleh0 = false } = {}) {
    const angka = ambilAngka(input);
    const minimal = boleh0 ? 0 : 1;
    if (Number.isNaN(angka)) return tampilkanGalat(input, 'Nominal tidak boleh kosong.');
    if (!Number.isInteger(angka)) return tampilkanGalat(input, 'Nominal harus berupa angka bulat.');
    if (angka < minimal) return tampilkanGalat(input, boleh0 ? 'Nominal tidak boleh negatif.' : 'Nominal harus lebih dari 0.');
    if (angka > BATAS_NOMINAL) return tampilkanGalat(input, 'Nominal maksimal Rp1.000.000.000.');
    return true;
}

const emailValid = (teks) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(teks);

function pasangDialog() {
    document.addEventListener('click', (e) => {
        const tutup = e.target.closest('[data-tutup]');
        if (tutup) tutup.closest('dialog').close();
    });
    $$('dialog').forEach((dialog) => {
        dialog.addEventListener('click', (e) => { if (e.target === dialog) dialog.close(); });
        dialog.addEventListener('close', () => { $$('form', dialog).forEach(bersihkanGalat); });
    });
    $$('form').forEach((form) => {
        form.addEventListener('input', (e) => {
            const bidang = e.target.closest('.field');
            if (bidang) {
                bidang.classList.remove('is-error');
                const pesan = $('.field__error', bidang);
                if (pesan) pesan.textContent = '';
                e.target.removeAttribute('aria-invalid');
            }
        });
    });
}

function pasangSidebar() {
    const app = $('.app');
    const sidebar = $('#sidebar');
    const utama = $('#panelUtama');
    const tombol = $('#tombolMenu');
    const scrim = $('#scrim');
    const layarKecil = window.matchMedia('(max-width: 900px)');
    const bisaHover = window.matchMedia('(hover: hover)');

    function aturMenuSeluler(buka) {
        app.classList.toggle('is-buka', buka);
        scrim.hidden = !buka;
        tombol.setAttribute('aria-expanded', String(buka));
        tombol.setAttribute('aria-label', buka ? 'Tutup menu' : 'Buka menu');
        tombol.innerHTML = `<span class="icon" data-icon="${buka ? 'close' : 'menu'}"></span>`;
        pasangIkon(tombol);
    }

    utama.addEventListener('mouseenter', () => {
        if (!layarKecil.matches && bisaHover.matches) app.classList.add('is-kecil');
    });
    sidebar.addEventListener('mouseenter', () => {
        if (!layarKecil.matches) app.classList.remove('is-kecil');
    });
    sidebar.addEventListener('focusin', () => {
        if (!layarKecil.matches) app.classList.remove('is-kecil');
    });

    tombol.addEventListener('click', () => aturMenuSeluler(!app.classList.contains('is-buka')));
    scrim.addEventListener('click', () => aturMenuSeluler(false));
    utama.addEventListener('pointerdown', () => { if (app.classList.contains('is-buka')) aturMenuSeluler(false); });
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && app.classList.contains('is-buka')) aturMenuSeluler(false); });
    layarKecil.addEventListener('change', () => {
        aturMenuSeluler(false);
        app.classList.remove('is-kecil');
    });

    $$('[data-aksi="keluar"]').forEach((el) => el.addEventListener('click', keluarAkun));
}

function isiKerangka() {
    const ringkas = hitung();
    isi('periode', labelBulan(BULAN_AKTIF));
    isi('catatan-sidebar', levelSkor(ringkas.skor, ringkas.adaData).catatan);
}

function cekPengingat() {
    const sekarang = new Date();
    const kunci = KUNCI_PENGINGAT + SESI.id;
    if (!data.pengaturan.pengingat || sekarang.getHours() < 20) return;
    if (localStorage.getItem(kunci) === hariIni()) return;
    localStorage.setItem(kunci, hariIni());
    if (!data.transaksi.some((t) => t.tanggal === hariIni())) tampilkanToast('Jangan lupa catat transaksi hari ini.');
}

/* ---------- [7] Halaman Dashboard ---------- */
const PESAN_MASKOT = [
    '"Halo! Uangmu punya cerita baru hari ini. Yuk, kita cek!"',
    '"Catat pengeluaran kecil juga ya, biar saldomu tetap terkendali."',
    '"Sisihkan sedikit demi sedikit, lama-lama jadi bukit."',
    '"Cek anggaranmu sebelum jajan, dompet akan berterima kasih."'
];
let indeksPesan = 0;

function salamWaktu() {
    const jam = new Date().getHours();
    if (jam >= 4 && jam < 11) return 'Selamat pagi';
    if (jam >= 11 && jam < 15) return 'Selamat siang';
    if (jam >= 15 && jam < 18) return 'Selamat sore';
    return 'Selamat malam';
}

function renderDashboard() {
    const r = hitung();
    const level = levelSkor(r.skor, r.adaData);
    const namaDepan = SESI.nama.trim().split(/\s+/)[0];
    isi('sapaan', `${salamWaktu()}, ${namaDepan}! Siap mengatur uang hari ini?`);
    isi('saldo', (r.saldo < 0 ? '-' : '') + rp(r.saldo));
    isi('status-saldo', r.saldo < 0 ? 'Minus' : (r.masuk > 0 && r.saldo < r.masuk * 0.1 ? 'Waspada' : 'Aman'));
    isi('masuk', rp(r.masuk));
    isi('masuk-catatan', `${r.bulanIni.filter((t) => t.jenis === 'masuk').length} transaksi pemasukan`);
    isi('keluar', rp(r.keluar));
    isi('keluar-catatan', `${persenKoma(r.rasio)} dari pemasukan`);
    isi('tabungan', rp(data.tabungan));
    isi('jumlah-target', `${data.target.length} Target Aktif`);
    isi('pesan-maskot', PESAN_MASKOT[indeksPesan]);

    isi('skor', r.skor);
    isi('skor-label', level.label);
    isi('skor-teks', r.adaData ? `Skor keuanganmu bulan ini: ${r.skor}/100. ${level.kalimat}` : level.kalimat);
    isi('rasio', persenKoma(r.rasio));
    isi('kepatuhan', `${Math.round(r.kepatuhan)}%`);
    $('#cincinIsi').style.strokeDashoffset = String(238.76 * (1 - r.skor / 100));

    renderInsight(r);
    renderBatang();
    renderTerbaru();
}

function renderInsight(r) {
    const minggu = pengeluaranPerMinggu();
    const tanggalHariIni = Number(hariIni().slice(8, 10));
    const bulanLalu = totalBulan(geserBulan(BULAN_AKTIF, -1));
    const bersihLalu = bulanLalu.masuk - bulanLalu.keluar;

    let teksPola = 'Belum cukup data untuk membandingkan minggu pertama dan kedua.';
    if (tanggalHariIni < 8) teksPola = 'Pola mingguan akan terlihat setelah minggu pertama berlalu.';
    else if (minggu[0] + minggu[1] > 0) {
        if (minggu[1] > minggu[0]) teksPola = 'Pengeluaranmu minggu kedua meningkat dibandingkan minggu pertama.';
        else if (minggu[1] < minggu[0]) teksPola = 'Pengeluaranmu minggu kedua menurun dibandingkan minggu pertama.';
        else teksPola = 'Pengeluaranmu minggu kedua sama dengan minggu pertama.';
    }

    let teksTabung = 'Belum ada data bulan lalu untuk dibandingkan.';
    if (r.adaData && (bulanLalu.masuk || bulanLalu.keluar)) {
        if (r.bersih > bersihLalu) teksTabung = 'Kamu berhasil menyisihkan lebih banyak uang dibandingkan bulan lalu.';
        else if (r.bersih < bersihLalu) teksTabung = 'Uang yang kamu sisihkan lebih sedikit dibandingkan bulan lalu.';
        else teksTabung = 'Uang yang kamu sisihkan sama dengan bulan lalu.';
    }

    const butir = [
        { ikon: 'utensils', judul: 'Kategori Terbesar', teks: r.kategoriTerbesar ? `Pengeluaran ${r.kategoriTerbesar[0].toLowerCase()} menjadi kategori terbesar bulan ini.` : 'Belum ada pengeluaran bulan ini.' },
        { ikon: 'trendUp', judul: 'Pola Mingguan', teks: teksPola },
        { ikon: 'piggy', judul: 'Konsistensi Menabung', teks: teksTabung },
        { ikon: 'coffee', judul: 'Peluang Hemat', teks: `Kurangi jajan ${rp(10000)}/hari untuk hemat ${rp(300000)} dalam 30 hari.` }
    ];
    const daftar = $('#daftarInsight');
    daftar.innerHTML = butir.map((b) => `
        <li class="insight__item">
            <span class="bulat"><span class="icon" data-icon="${b.ikon}"></span></span>
            <div><h3>${b.judul}</h3><p>${esc(b.teks)}</p></div>
        </li>`).join('');
    pasangIkon(daftar);
}

function renderBatang() {
    const bulan = [-5, -4, -3, -2, -1, 0].map((s) => geserBulan(BULAN_AKTIF, s));
    const nilai = bulan.map((ym) => ({ ym, ...totalBulan(ym) }));
    const maks = Math.max(1, ...nilai.map((n) => Math.max(n.masuk, n.keluar)));
    const wadah = $('#grafikBatang');
    wadah.innerHTML = nilai.map((n) => `
        <div class="batang__kolom" title="${bulanSingkat(n.ym)}: pemasukan ${rp(n.masuk)}, pengeluaran ${rp(n.keluar)}">
            <div class="batang__pasang">
                <span class="batang__sisi" data-tinggi="${(n.masuk / maks) * 100}" style="height:0"></span>
                <span class="batang__sisi batang__sisi--muda" data-tinggi="${(n.keluar / maks) * 100}" style="height:0"></span>
            </div>
            <span class="batang__bulan${n.ym === BULAN_AKTIF ? ' is-aktif' : ''}">${bulanSingkat(n.ym)}</span>
        </div>`).join('');
    requestAnimationFrame(() => {
        $$('.batang__sisi', wadah).forEach((el) => { el.style.height = `${el.dataset.tinggi}%`; });
    });
}

function renderTerbaru() {
    const daftar = $('#daftarTerbaru');
    const terbaru = urutTerbaru(data.transaksi).slice(0, 3);
    if (!terbaru.length) {
        daftar.innerHTML = '<li class="kosong">Belum ada transaksi.</li>';
        return;
    }
    daftar.innerHTML = terbaru.map((t) => `
        <li>
            <div>
                <p class="terbaru__nama">${esc(t.nama)}</p>
                <p class="terbaru__ket">${tanggalPendek(t.tanggal)} · ${esc(t.kategori)}</p>
            </div>
            <p class="terbaru__nominal">${rpTanda(t.nominal, t.jenis)}</p>
        </li>`).join('');
}

function pasangDashboard() {
    renderDashboard();
    $('#gantiPesan').addEventListener('click', (e) => {
        indeksPesan = (indeksPesan + 1) % PESAN_MASKOT.length;
        isi('pesan-maskot', PESAN_MASKOT[indeksPesan]);
        const tombol = e.currentTarget;
        tombol.classList.remove('is-putar');
        void tombol.offsetWidth;
        tombol.classList.add('is-putar');
    });
}

/* ---------- [8] Halaman Transaksi ---------- */
let idHapus = null;

function isiPilihan(select, daftar, awal) {
    select.innerHTML = (awal ? `<option value="">${awal}</option>` : '') + daftar.map((k) => `<option value="${esc(k)}">${esc(k)}</option>`).join('');
}

function renderTransaksi() {
    const kata = $('#cariTransaksi').value.trim().toLowerCase();
    const jenis = $('#filterJenis').value;
    const kategori = $('#filterKategori').value;
    const hasil = urutTerbaru(data.transaksi).filter((t) =>
        (!kata || t.nama.toLowerCase().includes(kata) || (t.catatan || '').toLowerCase().includes(kata)) &&
        (!jenis || t.jenis === jenis) && (!kategori || t.kategori === kategori));
    $('#badanTransaksi').innerHTML = hasil.map((t) => `
        <tr>
            <td class="tabel__tgl">${t.tanggal}</td>
            <td><p class="tabel__nama">${esc(t.nama)}</p>${t.catatan ? `<p class="tabel__cat">${esc(t.catatan)}</p>` : ''}</td>
            <td><span class="chip">${esc(t.kategori)}</span></td>
            <td class="rata-kanan tabel__nominal">${rpTanda(t.nominal, t.jenis)}</td>
            <td class="rata-kanan"><button type="button" class="tombol-hapus" data-hapus="${t.id}" aria-label="Hapus ${esc(t.nama)}"><span class="icon" data-icon="trash"></span>Hapus</button></td>
        </tr>`).join('');
    pasangIkon($('#badanTransaksi'));
    $('#kosongTransaksi').hidden = hasil.length > 0;
}

function isiKategoriForm() {
    const select = $('#txKategori');
    if ($('#txJenis').value === 'masuk') isiPilihan(select, [KATEGORI_MASUK]);
    else isiPilihan(select, daftarKategori());
}

function bukaFormTransaksi() {
    const form = $('#formTransaksi');
    form.reset();
    bersihkanGalat(form);
    $('#txJenis').value = 'keluar';
    isiKategoriForm();
    $('#txTanggal').value = hariIni();
    $('#dialogTransaksi').showModal();
}

function simpanTransaksi(e) {
    e.preventDefault();
    const form = e.currentTarget;
    bersihkanGalat(form);
    const nama = $('#txNama', form);
    const catatan = $('#txCatatan', form);
    const tanggal = $('#txTanggal', form);
    const nominal = $('#txNominal', form);
    let sah = true;

    const teksNama = nama.value.trim();
    if (!teksNama) sah = tampilkanGalat(nama, 'Nama transaksi tidak boleh kosong.');
    else if (teksNama.length < 3) sah = tampilkanGalat(nama, 'Nama transaksi minimal 3 karakter.');
    if (!/^\d{4}-\d{2}-\d{2}$/.test(tanggal.value)) sah = tampilkanGalat(tanggal, 'Tanggal tidak boleh kosong.');
    if (!nominalValid(nominal)) sah = false;
    if (!sah) return;

    const transaksi = {
        id: buatId(), tanggal: tanggal.value, nama: teksNama, catatan: catatan.value.trim(),
        jenis: $('#txJenis', form).value, kategori: $('#txKategori', form).value, nominal: ambilAngka(nominal)
    };
    data.transaksi.unshift(transaksi);
    simpanData();
    $('#dialogTransaksi').close();
    isiPilihan($('#filterKategori'), [KATEGORI_MASUK, ...daftarKategori()], 'Semua Kategori');
    renderTransaksi();
    isiKerangka();

    let pesan = 'Transaksi tersimpan.';
    if (transaksi.jenis === 'keluar' && data.pengaturan.peringatan) {
        const anggaran = hitung().anggaran.find((a) => a.kategori === transaksi.kategori);
        if (anggaran && anggaran.persen >= AMBANG_PERINGATAN) pesan += ` Anggaran ${anggaran.kategori} sudah ${Math.floor(anggaran.persen)}%.`;
    }
    tampilkanToast(pesan);
}

function pasangTransaksi() {
    isiPilihan($('#filterKategori'), [KATEGORI_MASUK, ...daftarKategori()], 'Semua Kategori');
    renderTransaksi();
    ['#cariTransaksi', '#filterJenis', '#filterKategori'].forEach((id) => {
        $(id).addEventListener('input', renderTransaksi);
    });
    $('#bukaTransaksi').addEventListener('click', bukaFormTransaksi);
    $('#txJenis').addEventListener('change', isiKategoriForm);
    $('#formTransaksi').addEventListener('submit', simpanTransaksi);
    $('#badanTransaksi').addEventListener('click', (e) => {
        const tombol = e.target.closest('[data-hapus]');
        if (!tombol) return;
        idHapus = tombol.dataset.hapus;
        $('#dialogHapus').showModal();
    });
    $('#tombolHapusYa').addEventListener('click', () => {
        data.transaksi = data.transaksi.filter((t) => t.id !== idHapus);
        simpanData();
        $('#dialogHapus').close();
        renderTransaksi();
        isiKerangka();
        tampilkanToast('Transaksi dihapus.');
    });
    if (location.hash === '#catat') {
        bukaFormTransaksi();
        history.replaceState(null, '', location.pathname);
    }
}

/* ---------- [9] Halaman Anggaran ---------- */
function renderAnggaran() {
    const r = hitung();
    const sisa = r.totalBatas - r.totalTerpakai;
    const hariTersisa = new Date(Number(BULAN_AKTIF.slice(0, 4)), Number(BULAN_AKTIF.slice(5, 7)), 0).getDate() - new Date().getDate();
    isi('total-anggaran', rp(r.totalBatas));
    isi('jumlah-kategori', `${r.anggaran.length} kategori aktif bulan ini`);
    isi('anggaran-terpakai', rp(r.totalTerpakai));
    isi('persen-terpakai', `${r.totalBatas > 0 ? Math.floor((r.totalTerpakai / r.totalBatas) * 100) : 0}% dari batas bulanan`);
    isi('sisa-anggaran', (sisa < 0 ? '-' : '') + rp(sisa));
    isi('sisa-hari', sisa <= 0 ? 'Anggaran bulan ini sudah habis' : (hariTersisa > 0 ? `Cukup untuk ${hariTersisa} hari ke depan` : 'Cukup untuk hari ini'));
    renderSimulasi(sisa);

    const daftar = $('#daftarAnggaran');
    if (!r.anggaran.length) {
        daftar.innerHTML = '<p class="kosong">Belum ada anggaran. Tekan Buat Anggaran untuk memulai.</p>';
        return;
    }
    daftar.innerHTML = r.anggaran.map((a) => {
        const persen = Math.floor(a.persen);
        let pesan = '';
        if (persen >= 100) pesan = 'Anggaran sudah terlampaui. Tahan dulu pengeluaranmu.';
        else if (persen >= 95) pesan = 'Sisa anggaran tinggal sedikit. Dompet minta istirahat dulu!';
        else if (persen >= 90) pesan = 'Eits, anggaranmu hampir habis. Saatnya sedikit mengerem.';
        return `
        <article class="card ang-kartu">
            <header class="ang-kartu__atas">
                <div>
                    <h3>${esc(a.kategori)}</h3>
                    <p class="ang-kartu__nilai">${rp(a.terpakai)} dari ${rp(a.batas)}</p>
                </div>
                <span class="lencana${persen >= 90 ? ' is-tinggi' : ''}">${persen}%</span>
            </header>
            <div class="progres" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${Math.min(persen, 100)}" aria-label="Pemakaian ${esc(a.kategori)}"><span style="width:${Math.min(persen, 100)}%"></span></div>
            ${pesan ? `<p class="ang-kartu__pesan">${pesan}</p>` : `<p class="ang-kartu__sisa">Sisa anggaran: ${rp(a.sisa)}</p>`}
        </article>`;
    }).join('');
}

function renderSimulasi(sisa) {
    const hemat = Number($('#geserHemat').value);
    $('#nilaiHemat').textContent = rp(hemat);
    isi('estimasi', (sisa + hemat < 0 ? '-' : '') + rp(sisa + hemat));
    isi('estimasi-catatan', `Kamu bisa menambah tabungan ${rp(hemat)} lebih banyak bulan ini!`);
}

function pasangAnggaran() {
    renderAnggaran();
    $('#geserHemat').addEventListener('input', () => {
        const r = hitung();
        renderSimulasi(r.totalBatas - r.totalTerpakai);
    });
    $('#bukaAnggaran').addEventListener('click', () => {
        const form = $('#formAnggaran');
        form.reset();
        bersihkanGalat(form);
        $('#daftarKategori').innerHTML = daftarKategori().map((k) => `<option value="${esc(k)}"></option>`).join('');
        $('#dialogAnggaran').showModal();
    });
    $('#formAnggaran').addEventListener('submit', (e) => {
        e.preventDefault();
        const form = e.currentTarget;
        bersihkanGalat(form);
        const kategori = $('#angKategori', form);
        const batas = $('#angBatas', form);
        let sah = true;
        const nama = kategori.value.trim();
        if (!nama) sah = tampilkanGalat(kategori, 'Kategori tidak boleh kosong.');
        else if (nama.toLowerCase() === KATEGORI_MASUK.toLowerCase()) sah = tampilkanGalat(kategori, 'Kategori ini khusus untuk pemasukan.');
        if (!nominalValid(batas)) sah = false;
        if (!sah) return;
        const ada = data.anggaran.find((a) => a.kategori.toLowerCase() === nama.toLowerCase());
        if (ada) ada.batas = ambilAngka(batas);
        else data.anggaran.push({ kategori: nama, batas: ambilAngka(batas) });
        simpanData();
        $('#dialogAnggaran').close();
        renderAnggaran();
        isiKerangka();
        tampilkanToast(ada ? 'Anggaran diperbarui.' : 'Anggaran tersimpan.');
    });
}

/* ---------- [10] Halaman Laporan ---------- */
let rentang = 'bulanan';

function dataTren() {
    if (rentang === 'harian') {
        const hari = [];
        for (let i = 6; i >= 0; i--) {
            const d = new Date();
            d.setDate(d.getDate() - i);
            hari.push(isoTanggal(d));
        }
        return {
            judul: 'Tren Keuangan Harian', sub: 'Perbandingan pemasukan dan pengeluaran 7 hari terakhir',
            titik: hari.map((h) => {
                const daftar = data.transaksi.filter((t) => t.tanggal === h);
                return { label: tanggalPendek(h), masuk: jumlahJenis(daftar, 'masuk'), keluar: jumlahJenis(daftar, 'keluar') };
            })
        };
    }
    if (rentang === 'mingguan') {
        const jumlahMinggu = Math.ceil(new Date(Number(BULAN_AKTIF.slice(0, 4)), Number(BULAN_AKTIF.slice(5, 7)), 0).getDate() / 7);
        const titik = [];
        for (let m = 1; m <= jumlahMinggu; m++) {
            const daftar = transaksiBulan(BULAN_AKTIF).filter((t) => mingguKe(t.tanggal) === m);
            titik.push({ label: `Mg ${m}`, masuk: jumlahJenis(daftar, 'masuk'), keluar: jumlahJenis(daftar, 'keluar') });
        }
        return { judul: 'Tren Keuangan Mingguan', sub: 'Perbandingan pemasukan dan pengeluaran tiap minggu bulan ini', titik };
    }
    return {
        judul: 'Tren Keuangan Bulanan', sub: 'Perbandingan pemasukan dan pengeluaran sepanjang semester',
        titik: [-5, -4, -3, -2, -1, 0].map((s) => {
            const ym = geserBulan(BULAN_AKTIF, s);
            return { label: bulanSingkat(ym), ...totalBulan(ym) };
        })
    };
}

function renderTren() {
    const { judul, sub, titik } = dataTren();
    $('#judulTren').textContent = judul;
    $('#subTren').textContent = sub;
    const L = 600, T = 230, tepi = 18;
    const n = titik.length;
    const maks = Math.max(1, ...titik.map((p) => Math.max(p.masuk, p.keluar)));
    const x = (i) => ((i + 0.5) / n) * L;
    const y = (v) => T - tepi - (v / maks) * (T - tepi * 2);
    const garis = (kunci) => titik.map((p, i) => `${i ? 'L' : 'M'}${x(i).toFixed(1)} ${y(p[kunci]).toFixed(1)}`).join(' ');
    const akhir = n - 1;
    const sasaran = titik.map((p, i) => `<circle cx="${x(i).toFixed(1)}" cy="${y(p.masuk).toFixed(1)}" r="9" fill="transparent"><title>${p.label}: pemasukan ${rp(p.masuk)}</title></circle><circle cx="${x(i).toFixed(1)}" cy="${y(p.keluar).toFixed(1)}" r="9" fill="transparent"><title>${p.label}: pengeluaran ${rp(p.keluar)}</title></circle>`).join('');
    $('#grafikTren').innerHTML = `
        <svg viewBox="0 0 ${L} ${T}" preserveAspectRatio="xMidYMid meet" aria-hidden="true">
            <line class="tren__garis-dasar" x1="0" y1="${T - tepi}" x2="${L}" y2="${T - tepi}"/>
            <path class="tren__garis tren__garis--keluar" d="${garis('keluar')}"/>
            <path class="tren__garis tren__garis--masuk" d="${garis('masuk')}"/>
            <circle class="tren__titik-keluar" cx="${x(akhir).toFixed(1)}" cy="${y(titik[akhir].keluar).toFixed(1)}" r="5"/>
            <circle class="tren__titik-masuk" cx="${x(akhir).toFixed(1)}" cy="${y(titik[akhir].masuk).toFixed(1)}" r="5"/>
            ${sasaran}
        </svg>`;
    const label = $('#labelTren');
    label.style.gridTemplateColumns = `repeat(${n}, 1fr)`;
    label.innerHTML = titik.map((p, i) => `<span${i === akhir ? ' class="is-aktif"' : ''}>${p.label}</span>`).join('');
}

function renderLaporan() {
    const r = hitung();
    const totalKeluar = r.keluar;
    if (r.kategoriTerbesar) {
        isi('kategori-tertinggi', r.kategoriTerbesar[0]);
        isi('kategori-nilai', `${rp(r.kategoriTerbesar[1])} (${Math.round((r.kategoriTerbesar[1] / totalKeluar) * 100)}%)`);
    } else {
        isi('kategori-tertinggi', '-');
        isi('kategori-nilai', 'Belum ada pengeluaran');
    }
    const selisih = data.tabungan - data.tabunganBulanLalu;
    isi('tabungan', rp(data.tabungan));
    isi('tabungan-naik', selisih > 0 ? `Naik ${rp(selisih)} dari bulan lalu` : (selisih < 0 ? `Turun ${rp(selisih)} dari bulan lalu` : 'Sama seperti bulan lalu'));
    isi('saldo-bersih', (r.bersih >= 0 ? '+' : '-') + rp(r.bersih));
    isi('surplus', r.masuk > 0 ? `${r.bersih >= 0 ? 'Surplus' : 'Defisit'} ${persenKoma(Math.abs(r.bersih / r.masuk) * 100)} dari pemasukan` : 'Belum ada pemasukan');
    renderTren();
    renderAnalisis(r);
}

function renderAnalisis(r) {
    const butir = [];
    if (r.kategoriSering) butir.push(`Kamu paling sering mengeluarkan uang untuk ${r.kategoriSering[0].toLowerCase()}.`);
    const lalu = data.kategoriBulanLalu.Hiburan;
    const kini = r.perKategori.Hiburan || 0;
    if (lalu !== undefined) {
        if (kini < lalu) butir.push('Pengeluaran hiburanmu lebih rendah dibandingkan bulan lalu.');
        else if (kini > lalu) butir.push('Pengeluaran hiburanmu lebih tinggi dibandingkan bulan lalu.');
        else butir.push('Pengeluaran hiburanmu sama dengan bulan lalu.');
    }
    const minggu = pengeluaranPerMinggu();
    const terbesar = Math.max(...minggu);
    if (terbesar > 0) butir.push(`Sebagian besar pengeluaran terjadi pada minggu ${URUTAN[minggu.indexOf(terbesar)]} bulan ini.`);
    if (!butir.length) butir.push('Belum ada catatan transaksi untuk dianalisis.');
    $('#daftarAnalisis').innerHTML = butir.map((teks) => `<li>"${esc(teks)}"</li>`).join('');
}

function eksporLaporan() {
    let daftar = data.transaksi;
    if (rentang === 'harian') {
        const batas = new Date();
        batas.setDate(batas.getDate() - 6);
        daftar = daftar.filter((t) => t.tanggal >= isoTanggal(batas));
    } else if (rentang === 'mingguan') {
        daftar = transaksiBulan(BULAN_AKTIF);
    }
    const sel = (nilai) => `"${String(nilai).replace(/"/g, '""')}"`;
    const baris = [['Tanggal', 'Nama', 'Catatan', 'Jenis', 'Kategori', 'Nominal'].join(',')]
        .concat(urutTerbaru(daftar).map((t) => [t.tanggal, sel(t.nama), sel(t.catatan || ''), t.jenis === 'masuk' ? 'Pemasukan' : 'Pengeluaran', sel(t.kategori), t.nominal].join(',')));
    const blob = new Blob(['\ufeff' + baris.join('\r\n')], { type: 'text/csv;charset=utf-8' });
    const tautan = document.createElement('a');
    tautan.href = URL.createObjectURL(blob);
    tautan.download = `laporan-keuangan-${rentang}-${hariIni()}.csv`;
    document.body.appendChild(tautan);
    tautan.click();
    tautan.remove();
    URL.revokeObjectURL(tautan.href);
    tampilkanToast('Laporan berhasil diekspor.');
}

function pasangLaporan() {
    renderLaporan();
    $$('.segmen__tombol').forEach((tombol) => {
        tombol.addEventListener('click', () => {
            rentang = tombol.dataset.rentang;
            $$('.segmen__tombol').forEach((t) => {
                const aktif = t === tombol;
                t.classList.toggle('is-active', aktif);
                t.setAttribute('aria-pressed', String(aktif));
            });
            renderTren();
        });
    });
    $('#ekspor').addEventListener('click', eksporLaporan);
}

/* ---------- [11] Halaman Target Tabungan ---------- */
let idTarget = null;

function hitungSimulator() {
    const baca = (id) => { const n = Number($(id).value); return Number.isFinite(n) && n > 0 ? n : 0; };
    const kurang = Math.max(0, baca('#simTarget') - baca('#simSaatIni'));
    const bulan = baca('#simBulan');
    const perBulan = bulan > 0 ? kurang / bulan : 0;
    isi('sim-bulan', rp(perBulan));
    isi('sim-minggu', rp(perBulan / 4));
    isi('sim-hari', rp(perBulan / 30));
}

function renderTarget() {
    isi('total-target', rp(jumlah(data.target, (t) => t.terkumpul)));
    isi('jumlah-rencana', `Dari ${data.target.length} rencana tabunganmu`);
    const daftar = $('#daftarTarget');
    if (!data.target.length) {
        daftar.innerHTML = '<p class="kosong">Belum ada target. Tekan Buat Target Baru untuk memulai.</p>';
        return;
    }
    daftar.innerHTML = data.target.map((t) => {
        const persen = Math.min(100, Math.floor((t.terkumpul / t.nominal) * 100));
        const selesai = t.terkumpul >= t.nominal;
        const tenggat = `${bulanSingkat(t.tenggat)} ${t.tenggat.slice(0, 4)}`;
        return `
        <article class="card target-kartu${selesai ? ' target-kartu--selesai' : ''}">
            <header class="target-kartu__atas"><h3>${esc(t.nama)}</h3><span class="lencana">${persen}%</span></header>
            <p class="target-kartu__info">Target: ${rp(t.nominal)} · ${selesai ? 'Tercapai!' : tenggat}</p>
            <p class="target-kartu__nilai">${rp(t.terkumpul)}</p>
            <div class="progres" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${persen}" aria-label="Progres ${esc(t.nama)}"><span style="width:${persen}%"></span></div>
            ${selesai
                ? '<p>YEY! Target tabungan tercapai. Usahamu akhirnya membuahkan hasil!</p>'
                : `<p class="target-kartu__info">Kurang ${rp(t.nominal - t.terkumpul)} lagi</p><button type="button" class="btn btn--soft" data-setor="${t.id}">Tambah Tabungan</button>`}
        </article>`;
    }).join('');
}

function pasangTarget() {
    renderTarget();
    hitungSimulator();
    ['#simTarget', '#simSaatIni', '#simBulan'].forEach((id) => $(id).addEventListener('input', hitungSimulator));

    $('#tgTenggat').min = BULAN_AKTIF;
    $('#bukaTarget').addEventListener('click', () => {
        const form = $('#formTarget');
        form.reset();
        bersihkanGalat(form);
        $('#dialogTarget').showModal();
    });
    $('#formTarget').addEventListener('submit', (e) => {
        e.preventDefault();
        const form = e.currentTarget;
        bersihkanGalat(form);
        const nama = $('#tgNama', form);
        const nominal = $('#tgNominal', form);
        const awal = $('#tgAwal', form);
        const tenggat = $('#tgTenggat', form);
        let sah = true;
        const teksNama = nama.value.trim();
        if (!teksNama) sah = tampilkanGalat(nama, 'Nama target tidak boleh kosong.');
        else if (teksNama.length < 3) sah = tampilkanGalat(nama, 'Nama target minimal 3 karakter.');
        if (!nominalValid(nominal)) sah = false;
        if (awal.value.trim() === '') awal.value = '0';
        if (!nominalValid(awal, { boleh0: true })) sah = false;
        else if (sah && ambilAngka(awal) > ambilAngka(nominal)) sah = tampilkanGalat(awal, 'Tabungan saat ini tidak boleh melebihi target.');
        if (!/^\d{4}-\d{2}$/.test(tenggat.value)) sah = tampilkanGalat(tenggat, 'Tenggat tidak boleh kosong.');
        else if (tenggat.value < BULAN_AKTIF) sah = tampilkanGalat(tenggat, 'Tenggat tidak boleh sebelum bulan ini.');
        if (!sah) return;
        data.target.push({ id: buatId(), nama: teksNama, nominal: ambilAngka(nominal), terkumpul: ambilAngka(awal), tenggat: tenggat.value });
        simpanData();
        $('#dialogTarget').close();
        renderTarget();
        tampilkanToast('Target tabungan tersimpan.');
    });

    $('#daftarTarget').addEventListener('click', (e) => {
        const tombol = e.target.closest('[data-setor]');
        if (!tombol) return;
        idTarget = tombol.dataset.setor;
        const target = data.target.find((t) => t.id === idTarget);
        const form = $('#formSetor');
        form.reset();
        bersihkanGalat(form);
        $('#dialogSetorJudul').textContent = `Tambah Tabungan: ${target.nama}`;
        $('#setorInfo').textContent = `Kurang ${rp(target.nominal - target.terkumpul)} lagi. Saldo tersedia ${rp(hitung().saldo)}.`;
        $('#dialogSetor').showModal();
    });
    $('#formSetor').addEventListener('submit', (e) => {
        e.preventDefault();
        const form = e.currentTarget;
        bersihkanGalat(form);
        const input = $('#setorNominal', form);
        const target = data.target.find((t) => t.id === idTarget);
        if (!nominalValid(input)) return;
        const nilai = ambilAngka(input);
        if (nilai > target.nominal - target.terkumpul) return tampilkanGalat(input, `Nominal melebihi kekurangan target (${rp(target.nominal - target.terkumpul)}).`);
        if (nilai > hitung().saldo) return tampilkanGalat(input, 'Saldo tersedia tidak cukup.');
        target.terkumpul += nilai;
        data.tabungan += nilai;
        data.saldoAwal -= nilai;
        simpanData();
        $('#dialogSetor').close();
        renderTarget();
        tampilkanToast(target.terkumpul >= target.nominal ? `Target ${target.nama} tercapai!` : 'Tabungan ditambahkan.');
    });
}

/* ---------- [12] Halaman Pengaturan ---------- */
function pasangPengaturan() {
    const pengguna = bacaPengguna().find((p) => p.id === SESI.id);
    $('#pgNama').value = pengguna.nama;
    $('#pgEmail').value = pengguna.email;
    $('#notifAnggaran').checked = data.pengaturan.peringatan;
    $('#notifHarian').checked = data.pengaturan.pengingat;

    $('#formProfil').addEventListener('submit', async (e) => {
        e.preventDefault();
        const form = e.currentTarget;
        bersihkanGalat(form);
        const nama = $('#pgNama', form);
        const email = $('#pgEmail', form);
        const sandi = $('#pgSandi', form);
        const daftar = bacaPengguna();
        let sah = true;
        if (nama.value.trim().length < 3) sah = tampilkanGalat(nama, 'Nama lengkap minimal 3 karakter.');
        const alamat = email.value.trim().toLowerCase();
        if (!alamat) sah = tampilkanGalat(email, 'Email tidak boleh kosong.');
        else if (!emailValid(alamat)) sah = tampilkanGalat(email, 'Format email belum benar.');
        else if (daftar.some((p) => p.email === alamat && p.id !== SESI.id)) sah = tampilkanGalat(email, 'Email sudah dipakai akun lain.');
        if (sandi.value && sandi.value.length < 8) sah = tampilkanGalat(sandi, 'Kata sandi baru minimal 8 karakter.');
        if (!sah) return;
        const diri = daftar.find((p) => p.id === SESI.id);
        diri.nama = nama.value.trim();
        diri.email = alamat;
        if (sandi.value) diri.sandi = await hashSandi(sandi.value);
        simpanPengguna(daftar);
        perbaruiSesi(diri);
        SESI = bacaSesi();
        sandi.value = '';
        tampilkanToast('Profil tersimpan.');
    });

    const simpanPilihan = () => {
        data.pengaturan.peringatan = $('#notifAnggaran').checked;
        data.pengaturan.pengingat = $('#notifHarian').checked;
        simpanData();
        tampilkanToast('Pengaturan tersimpan.');
    };
    $('#notifAnggaran').addEventListener('change', simpanPilihan);
    $('#notifHarian').addEventListener('change', simpanPilihan);

    $('#bukaReset').addEventListener('click', () => $('#dialogReset').showModal());
    $('#tombolResetYa').addEventListener('click', () => {
        const pengaturan = data.pengaturan;
        data = dataKosong();
        data.pengaturan = pengaturan;
        simpanData();
        $('#dialogReset').close();
        isiKerangka();
        tampilkanToast('Data keuangan direset.');
    });
}

/* ---------- [13] Halaman Masuk / Daftar ---------- */
function pasangMata() {
    $$('[data-mata]').forEach((tombol) => {
        tombol.addEventListener('click', () => {
            const input = $(`#${tombol.dataset.mata}`);
            const tampil = input.type === 'password';
            input.type = tampil ? 'text' : 'password';
            tombol.innerHTML = `<span class="icon" data-icon="${tampil ? 'eyeOff' : 'eye'}"></span>`;
            tombol.setAttribute('aria-label', tampil ? 'Sembunyikan kata sandi' : 'Tampilkan kata sandi');
            pasangIkon(tombol);
        });
    });
}

function pasangMasuk() {
    $('#formMasuk').addEventListener('submit', async (e) => {
        e.preventDefault();
        const form = e.currentTarget;
        bersihkanGalat(form);
        const email = $('#masukEmail');
        const sandi = $('#masukSandi');
        let sah = true;
        const alamat = email.value.trim().toLowerCase();
        if (!alamat) sah = tampilkanGalat(email, 'Email tidak boleh kosong.');
        else if (!emailValid(alamat)) sah = tampilkanGalat(email, 'Format email belum benar.');
        if (!sandi.value) sah = tampilkanGalat(sandi, 'Kata sandi tidak boleh kosong.');
        if (!sah) return;
        const pengguna = bacaPengguna().find((p) => p.email === alamat);
        if (!pengguna || pengguna.sandi !== await hashSandi(sandi.value)) {
            $('#pesanMasuk').textContent = 'Email atau kata sandi salah.';
            return;
        }
        simpanSesi(pengguna, $('#ingatSaya').checked);
        location.replace('index.html');
    });

    $('#bukaLupa').addEventListener('click', () => {
        const form = $('#formLupa');
        form.reset();
        bersihkanGalat(form);
        $('#lupaEmail').value = $('#masukEmail').value.trim();
        $('#dialogLupa').showModal();
    });
    $('#formLupa').addEventListener('submit', async (e) => {
        e.preventDefault();
        const form = e.currentTarget;
        bersihkanGalat(form);
        const email = $('#lupaEmail');
        const sandi = $('#lupaSandi');
        let sah = true;
        const alamat = email.value.trim().toLowerCase();
        if (!alamat) sah = tampilkanGalat(email, 'Email tidak boleh kosong.');
        else if (!emailValid(alamat)) sah = tampilkanGalat(email, 'Format email belum benar.');
        if (sandi.value.length < 8) sah = tampilkanGalat(sandi, 'Kata sandi baru minimal 8 karakter.');
        if (!sah) return;
        const daftar = bacaPengguna();
        const pengguna = daftar.find((p) => p.email === alamat);
        if (!pengguna) return tampilkanGalat(email, 'Email belum terdaftar.');
        pengguna.sandi = await hashSandi(sandi.value);
        simpanPengguna(daftar);
        $('#dialogLupa').close();
        $('#masukEmail').value = alamat;
        $('#masukSandi').value = '';
        tampilkanToast('Kata sandi berhasil diperbarui.');
    });
}

function pasangDaftar() {
    $('#formDaftar').addEventListener('submit', async (e) => {
        e.preventDefault();
        const form = e.currentTarget;
        bersihkanGalat(form);
        const nama = $('#daftarNama');
        const email = $('#daftarEmail');
        const sandi = $('#daftarSandi');
        const ulang = $('#daftarUlang');
        const daftar = bacaPengguna();
        let sah = true;
        if (nama.value.trim().length < 3) sah = tampilkanGalat(nama, 'Nama lengkap minimal 3 karakter.');
        const alamat = email.value.trim().toLowerCase();
        if (!alamat) sah = tampilkanGalat(email, 'Email tidak boleh kosong.');
        else if (!emailValid(alamat)) sah = tampilkanGalat(email, 'Format email belum benar.');
        else if (daftar.some((p) => p.email === alamat)) sah = tampilkanGalat(email, 'Email sudah terdaftar.');
        if (sandi.value.length < 8) sah = tampilkanGalat(sandi, 'Kata sandi minimal 8 karakter.');
        if (!ulang.value) sah = tampilkanGalat(ulang, 'Konfirmasi kata sandi tidak boleh kosong.');
        else if (ulang.value !== sandi.value) sah = tampilkanGalat(ulang, 'Konfirmasi kata sandi tidak sama.');
        if (!sah) return;
        const baru = { id: buatId(), nama: nama.value.trim(), email: alamat, sandi: await hashSandi(sandi.value) };
        daftar.push(baru);
        simpanPengguna(daftar);
        simpanSesi(baru, true);
        location.replace('index.html');
    });
}

/* ---------- Inisialisasi ---------- */
async function mulai() {
    pasangIkon();
    pasangDialog();

    if (HALAMAN === 'login' || HALAMAN === 'daftar') {
        await siapkanAkunContoh();
        if (bacaSesi()) { location.replace('index.html'); return; }
        pasangMata();
        if (HALAMAN === 'login') pasangMasuk(); else pasangDaftar();
        return;
    }

    SESI = bacaSesi();
    if (!SESI) { location.replace('login.html'); return; }
    muatData();
    pasangSidebar();
    isiKerangka();

    const halaman = {
        dashboard: pasangDashboard, transaksi: pasangTransaksi, anggaran: pasangAnggaran,
        laporan: pasangLaporan, target: pasangTarget, pengaturan: pasangPengaturan
    };
    halaman[HALAMAN]();
    cekPengingat();
}

mulai();
