# Panduan Portal Guru · VIVABIOLOGY Pembelahan Sel

Portal Guru (`guru.html`) menampilkan identitas siswa yang mengakses E-Module beserta seluruh proses belajarnya:

- halaman yang dibuka dan lamanya;
- bagian materi yang dibuka;
- simulasi 3D yang dibuka dan label struktur yang diklik;
- Tebak Fase (fase sebenarnya, jawaban siswa, benar/salah);
- Tantangan Eksplorasi 3D (jawaban tertulis dan status selesai);
- setiap pilihan jawaban dan nilai Kuis;
- perangkat dan fitur aksesibilitas yang dipakai.

## 1. Dua cara menyimpan data

| Mode | Cara kerja | Cocok untuk |
|---|---|---|
| **Perangkat ini** (tanpa server) | Data tersimpan di browser perangkat yang dipakai siswa. Portal Guru hanya dapat membaca data dari perangkat yang sama. | Uji coba, atau satu komputer lab dipakai bergantian |
| **Server Google Sheet** (disarankan) | Data setiap siswa dikirim ke satu Google Sheet milik guru. Portal Guru dapat dibuka dari perangkat mana pun. | Penelitian dengan banyak siswa dan perangkat |

Jika siswa belajar tanpa internet, datanya disimpan dulu di perangkat siswa. Data itu dikirim otomatis ke server saat perangkat kembali online dan E-Module dibuka lagi.

## 2. Memasang server Google Sheet (±10 menit, sekali saja)

1. Buka [sheets.new](https://sheets.new) untuk membuat Google Spreadsheet baru. Beri nama, misalnya *Data E-Module Pembelahan Sel*.
2. Pilih menu **Ekstensi → Apps Script**. Hapus isi editor, lalu tempel seluruh isi file `server/Code.gs`.
3. Pada baris paling atas, ganti `PASSWORD_GURU = 'guru123'` dengan password pilihan Anda. Tekan **Simpan** (ikon disket).
4. Pilih **Terapkan → Deployment baru**. Pada ikon roda gigi, pilih **Aplikasi web**, lalu isi:
   - **Jalankan sebagai:** *Saya*
   - **Yang memiliki akses:** *Siapa saja (Anyone)*
5. Tekan **Terapkan**, lalu **Izinkan akses**. Pilih akun Google Anda. Jika muncul peringatan, pilih **Advanced → Go to … (unsafe)**, lalu **Allow**.
6. Salin **URL aplikasi web**. Bentuknya `https://script.google.com/macros/s/…/exec`.
7. Buka `index.html` dan `guru.html` dengan editor teks (atau langsung di GitHub dengan ikon pensil). Cari baris berikut lalu tempel URL tadi di antara tanda kutip:
   ```js
   window.VIVA_API_URL = 'https://script.google.com/macros/s/…/exec';
   ```
8. Simpan dan unggah ulang kedua file ke GitHub. Naikkan juga nomor versi di `sw.js` (lihat README), agar perangkat siswa mengambil versi terbaru.
9. Uji coba:
   1. Buka E-Module, isi identitas percobaan, lalu kerjakan beberapa soal kuis.
   2. Pastikan baris baru muncul di tab **Aktivitas Siswa** pada Google Sheet.
   3. Buka Portal Guru, lalu masuk dengan password dari langkah 3.

> Setiap kali `Code.gs` diubah (misalnya password), pilih **Terapkan → Kelola deployment → ✏️ Edit → Versi: Versi baru → Terapkan**. URL tidak berubah.

## 3. Memakai Portal Guru

Buka `guru.html`, atau tekan **🔒 Portal Guru** di bawah formulir identitas siswa. Masukkan password.

- **Mode server:** gunakan password dari `Code.gs`.
- **Mode perangkat ini:** password awalnya `guru123`. Ubah lewat **⚙ Pengaturan**.

| Tab | Isi |
|---|---|
| Ringkasan | Jumlah siswa, rata-rata waktu belajar, rata-rata nilai kuis, ketuntasan, ketepatan Tebak Fase, akses per halaman, aktivitas terbaru |
| Siswa | Rekap per siswa. Klik nama siswa untuk membuka detail: linimasa proses belajar, jawaban kuis, dan jawaban tantangan |
| Kuis | Jawaban A–E setiap siswa per soal (hijau benar, merah salah) dan analisis butir (sebaran jawaban, % benar, kategori) |
| Tebak Fase | Rekap per siswa, ketepatan per fase, dan semua tebakan |
| Tantangan Eksplorasi 3D | Status selesai dan jawaban tertulis untuk 9 tantangan |
| Daftar Siswa | Nama, kelas, dan NISN siswa yang diisi guru (satu per satu atau tempel dari Excel). Siswa cukup memilih kelas dan namanya saat masuk E-Module |
| Kelola Tes | Token 5 huruf yang berganti setiap 2 menit (tombol Acak token, wajib/tidak), pengaturan password, durasi, batas pelanggaran, jumlah soal, serta bank soal: tambah, edit, hapus, ubah urutan, unggah Word/PDF, dan templat Word |
| Pretes & Postes | Statistik deskriptif, capaian, penguasaan per subtopik, rekap per siswa (selisih dan N-gain), semua percobaan dengan catatan pelanggaran, serta analisis butir (tingkat kesukaran, daya pembeda, sebaran jawaban) untuk pretes dan postes |
| Aksesibilitas | Jenis perangkat, sistem operasi, browser, dukungan 3D, koneksi, fitur aksesibilitas yang dipakai, serta kesiapan perangkat untuk menjalankan semua simulasi |
| Log Aktivitas | Semua aktivitas mentah. Dapat disaring per jenis |

**Tombol:**

- **Filter** kelas, tanggal, dan nama berlaku untuk semua tab, termasuk Export dan Cetak.
- **⬇ Export Excel (.xlsx)** mengunduh satu file berisi 12 sheet: Rekap Siswa, Waktu per Halaman, Kuis, Analisis Butir, Tebak Fase, Tantangan, Aksesibilitas, Pretes Postes, Tes Semua Percobaan, Analisis Butir Pretes, Analisis Butir Postes, dan Log Aktivitas.
- **🖨 Cetak / Simpan PDF** mencetak tab yang sedang dibuka atau laporan lengkap. Untuk menyimpan sebagai PDF, pilih **Simpan sebagai PDF** di jendela cetak. Laporan per siswa dapat dicetak dari jendela detail siswa.
- **⚙ Pengaturan** berisi URL server dan uji koneksi, sumber data, KKM kuis, muat ulang otomatis setiap 60 detik, dan password lokal.
- **🗑 Reset** menghapus data di perangkat ini dan/atau di server. Data server disalin dulu ke tab *Arsip …* di Google Sheet. Ketik `RESET` untuk konfirmasi.

## 4. Pemecahan masalah

- **Uji koneksi gagal.** Pastikan URL berakhiran `/exec` (bukan `/dev`), akses diatur *Siapa saja*, dan perangkat online.
- **"Respons server bukan JSON".** Deployment belum diberi izin, atau URL salah salin.
- **"Aksi tidak dikenal".** `Code.gs` sudah diubah tetapi belum dibuat *Versi baru* pada deployment.
- **Data siswa tidak muncul di server.** Pastikan `window.VIVA_API_URL` di `index.html` sudah terisi dan versi `sw.js` sudah dinaikkan. Minta siswa membuka E-Module sekali dalam keadaan online. Data yang tertunda akan terkirim otomatis.
- **Privasi.** Data hanya tersimpan di Google Sheet milik guru. Siswa tidak dapat membuka data siswa lain karena Portal Guru dan server memeriksa password.
