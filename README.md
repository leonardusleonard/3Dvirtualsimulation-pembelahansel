# VIVABIOLOGY · Pembelahan Sel Berbasis 3D Virtual Simulation (v2)

E-Module Interaktif Biologi untuk Fase F (Kurikulum Merdeka) dengan materi pokok **Pembelahan Sel**.
Modul ini dilengkapi simulasi 3D struktur kromosom, mitosis, dan meiosis yang dapat diputar, diperbesar, dihentikan, dan diulang.

© Leonardus · VIVABIOLOGY

---

## Isi folder

| File | Fungsi |
|---|---|
| `index.html` | Halaman utama E-Module: Sampul (Beranda), Pendahuluan, Materi, Simulasi 3D, Tantangan Eksplorasi 3D, Rangkuman, Kuis, Tes (pretes & postes) |
| `kuis-soal.js` | Bank 10 soal kuis bawaan (dapat diubah di Portal Guru > Kelola Kuis) |
| `tes-soal.js` | Bank 30 soal pretes/postes berbasis model 3D interaktif beserta pembahasan (dimuat saat halaman Tes dibuka) |
| `lib/` | pdf.js (Apache 2.0) untuk membaca soal PDF di Portal Guru |
| `README.txt` | Panduan lengkap: password guru, token tes, bank soal, dan mode jaringan lokal |
| `sim-kromosom.html` | Simulasi 3D struktur kromosom (WebGL, tanpa pustaka eksternal) |
| `sim-mitosis.html` | Simulasi 3D pembelahan mitosis (Three.js r169) beserta fitur Tebak Fase |
| `sim-meiosis.html` | Simulasi 3D pembelahan meiosis (Three.js r169) beserta fitur Tebak Fase |
| `guru.html` | Portal Guru: memantau identitas, akses, proses belajar, dan jawaban siswa; Export Excel (.xlsx), Cetak/Simpan PDF, Pengaturan, Reset |
| `server/Code.gs` | Kode Google Apps Script untuk menyimpan data semua siswa di Google Sheet (database Portal Guru) |
| `PANDUAN-PORTAL-GURU.md` | Langkah memasang server Google Sheet dan memakai Portal Guru |
| `sw.js` | *Service worker* yang menyimpan modul di perangkat agar bisa dibuka offline (PWA) |
| `manifest.webmanifest` | Identitas aplikasi (nama, warna, ikon) sehingga modul bisa dipasang di layar utama HP |
| `logo.png`, `logo-192.png`, `logo-512.png`, `logo-maskable-512.png` | Logo VIVABIOLOGY untuk ikon web dan aplikasi |
| `.nojekyll` | Menonaktifkan pemrosesan Jekyll di GitHub Pages (file kosong, jangan dihapus) |
| `README.md` | Petunjuk ini |

> Semua file harus berada dalam **satu folder yang sama** (jangan dipisah ke subfolder), kecuali folder `server` (kode Google Apps Script) dan folder `lib` (pembaca PDF untuk Portal Guru) yang harus ikut diunggah apa adanya.

---

## Cara mengunggah ke GitHub dan menayangkannya online (GitHub Pages)

### A. Lewat situs GitHub (tanpa perintah terminal)

1. Masuk ke <https://github.com> dan klik **New repository**.
2. Isi **Repository name**, misalnya `vivabiology-pembelahan-sel`. Gunakan huruf kecil dan tanda hubung, tanpa spasi.
3. Pilih **Public**, lalu klik **Create repository**.
4. Di halaman repositori, klik **uploading an existing file** (atau **Add file → Upload files**).
5. Buka folder ini di komputer, pilih **semua isinya** (bukan foldernya), lalu seret ke halaman unggah. Pastikan `index.html` berada langsung di halaman utama repositori, bukan di dalam subfolder.
   - File `.nojekyll` termasuk file tersembunyi. Jika tidak terlihat, aktifkan tampilan file tersembunyi (Windows: *View → Hidden items*; macOS: `Cmd + Shift + .`). Jika tetap tidak bisa diunggah, buat lewat **Add file → Create new file**, beri nama `.nojekyll`, biarkan kosong, lalu klik **Commit**.
6. Klik **Commit changes**.
7. Buka **Settings → Pages**. Pada **Build and deployment**, pilih **Source: Deploy from a branch**, **Branch: `main`**, folder **`/ (root)`**, lalu klik **Save**.
8. Tunggu 1–3 menit, lalu muat ulang halaman Settings → Pages. Alamat modul akan muncul, misalnya:
   `https://NAMA-AKUN.github.io/vivabiology-pembelahan-sel/`

### B. Lewat Git (terminal)

```bash
cd "VIVABIOLOGY Pembelahan Sel Berbasis 3D Virtual Simulation v2"
git init
git add .
git commit -m "VIVABIOLOGY Pembelahan Sel v2"
git branch -M main
git remote add origin https://github.com/NAMA-AKUN/vivabiology-pembelahan-sel.git
git push -u origin main
```

Setelah itu, aktifkan GitHub Pages seperti langkah A.7–A.8.

---

## Penggunaan online dan offline

| Bagian | Saat online | Saat offline |
|---|---|---|
| Beranda, Pendahuluan, Materi, Rangkuman, Kuis | ✅ | ✅ setelah pernah dibuka sekali |
| Simulasi 3D Struktur Kromosom | ✅ | ✅ setelah pernah dibuka sekali |
| Simulasi 3D Mitosis & Meiosis | ✅ (memuat Three.js dari cdn.jsdelivr.net) | ✅ setelah **tab Mitosis dan Meiosis** pernah dibuka sekali saat online |

**Agar siswa bisa memakai modul tanpa internet:**

1. Buka alamat GitHub Pages saat online.
2. Buka halaman **4. Simulasi 3D**, lalu klik tab **Struktur Kromosom**, **Mitosis**, dan **Meiosis** satu per satu sampai simulasinya tampil.
3. (Opsional) Pasang sebagai aplikasi: di Chrome Android pilih menu ⋮ → **Tambahkan ke layar utama / Instal aplikasi**; di Chrome/Edge laptop klik ikon instal di bilah alamat.
4. Setelah itu, modul dapat dibuka tanpa internet di perangkat dan browser yang sama.

Jika folder dibuka langsung dari komputer (klik dua kali `index.html`) tanpa internet, semua halaman dan simulasi kromosom tetap berjalan, tetapi simulasi mitosis dan meiosis memerlukan internet.

---

## Fitur aksesibilitas (inklusi)

Tombol **♿ Aksesibilitas** di pojok kanan atas membuka pengaturan berikut. Pilihan tersimpan di perangkat.

| Fitur | Membantu siapa |
|---|---|
| **Narasi audio** per kalimat (tombol *Dengarkan halaman ini* dan *Dengarkan penjelasan simulasi*) | Murid dengan hambatan penglihatan atau kesulitan membaca |
| **Teks berjalan** yang menampilkan dan menyorot kalimat yang sedang dibacakan; dapat dijalankan tanpa suara | Murid tuli atau dengan hambatan pendengaran, serta murid yang perlu panduan membaca |
| **Ukuran teks** (Normal sampai Sangat besar) | Murid dengan penglihatan terbatas (low vision) |
| **Kontras tinggi**, **spasi lebih lega**, **kurangi animasi** | Low vision, disleksia, dan murid yang peka terhadap gerakan |
| Navigasi papan ketik (Tab, Enter, Esc) dan tautan *Lompat ke konten* | Murid dengan hambatan motorik |

Catatan:
- Suara narasi memakai mesin pembaca (Text-to-Speech) bawaan perangkat. Suara bahasa Indonesia tersedia di sebagian besar HP Android dan di Chrome/Edge. Jika belum ada, pasang lewat pengaturan bahasa perangkat.
- Seluruh materi, simulasi, dan kuis disajikan secara visual dan tertulis, sehingga tidak ada informasi yang hanya tersedia lewat suara.

---

## Memperbarui modul

1. Ganti file yang diubah di repositori GitHub (Add file → Upload files, lalu Commit).
2. Buka `sw.js` dan **naikkan nomor versi** pada baris berikut, misalnya:
   ```js
   const CACHE = 'vivabiology-pembelahan-sel-v2-16';   // ubah menjadi v2-17, v2-18, dst.
   ```
3. Commit. Pengguna mendapat versi baru saat membuka modul berikutnya dalam keadaan online. Jika perubahan belum terlihat, muat ulang halaman satu atau dua kali.

---

## Kebutuhan perangkat

- Browser modern dengan dukungan WebGL: Chrome, Edge, Firefox, atau Safari versi terbaru.
- Disarankan memakai laptop/komputer. HP Android kelas menengah juga dapat digunakan.

## Lisensi pihak ketiga

- [Three.js](https://threejs.org) r169: lisensi MIT
- Font Inter Tight: SIL Open Font License 1.1


## Mode Jaringan Lokal (tanpa internet)
Untuk tes di sekolah tanpa internet, laptop guru dapat menjadi server: pasang Node.js, klik dua kali `JALANKAN-SERVER.bat` (atau `node server.js`), lalu siswa membuka alamat yang tampil (misalnya `http://192.168.1.7:3000/`) melalui Wi-Fi/hotspot yang sama. Tidak perlu `npm install`. Data tersimpan di folder `data-lokal/` (jangan diunggah). Panduan lengkap: README.txt bagian 13.
