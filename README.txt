VIVABIOLOGY · E-Module Interaktif Pembelahan Sel Berbasis 3D Virtual Simulation · v2.4
====================================================================================
Panduan langkah demi langkah untuk guru: memasang, menyiapkan, dan memakai E-Module
beserta Portal Guru.

DAFTAR ISI
  Bagian 1. Isi folder
  Bagian 2. Mengunggah E-Module ke GitHub Pages
  Bagian 3. Memasang server Google Sheet (agar data semua siswa terkumpul)
  Bagian 4. Masuk ke Portal Guru
  Bagian 5. Memasukkan daftar siswa (nama, kelas, NISN)
  Bagian 6. Mengatur tes: password, durasi, jumlah soal
  Bagian 7. Mengelola bank soal (tambah, edit, hapus, unggah PDF/Word)
  Bagian 8. Token tes (5 huruf, berganti setiap 5 menit)
  Bagian 9. Alur siswa: masuk, belajar, kuis, pretes/postes
  Bagian 10. Memantau hasil, Export Excel, Cetak/PDF, Reset
  Bagian 11. Jadwal pemakaian di kelas (ringkas)
  Bagian 12. Pemecahan masalah
  Bagian 13. Mode Jaringan Lokal (Node.js): tes di daerah tanpa internet
  Lampiran A. Kunci jawaban 24 soal bawaan (12 pretes + 12 postes)


BAGIAN 1. ISI FOLDER
--------------------
  index.html                 E-Module (1. Beranda s.d. 8. Tes)
  guru.html                  Portal Guru
  sim-kromosom.html          Simulasi 3D struktur kromosom
  sim-mitosis.html           Simulasi 3D mitosis
  sim-meiosis.html           Simulasi 3D meiosis
  viva-viewer.js             Penampil berkas (PDF, slide, video, Word, Aktivitas 3D) untuk Portal Guru & E-Module
  viva-media.js              Media soal: stimulus & pilihan berupa gambar/tabel/diagram, dan model 3D dari gambar guru
  kuis-soal.js               Bank 12 soal kuis bawaan bermodel 3D (dapat diubah di Portal Guru > Kelola Kuis)
  tes-soal.js                Bank soal bawaan: 12 soal pretes + 12 soal postes (instrumen tes visual-spasial)
  lib/                       Pembaca PDF (pdf.js, lisensi Apache 2.0) untuk unggah soal
  server/Code.gs             Kode server Google Apps Script
  sw.js, manifest.webmanifest, logo*.png, .nojekyll   File pendukung aplikasi
  PANDUAN-PORTAL-GURU.md     Penjelasan rinci Portal Guru
  README.md                  Petunjuk singkat GitHub Pages
  README.txt                 Panduan ini
  server.js, package.json    Server jaringan lokal (Node.js) untuk tes tanpa internet (Bagian 13)
  JALANKAN-SERVER.bat        Menjalankan server jaringan lokal di Windows (klik dua kali)
  IZINKAN-FIREWALL.bat       Mengizinkan HP/laptop siswa tersambung ke laptop guru (sekali saja)
  UNDUH-PUSTAKA-3D.bat       Menyimpan pustaka 3D ke laptop agar simulasi jalan tanpa internet
  jalankan-server.command    Menjalankan server jaringan lokal di macOS/Linux
  viva-config.js             Sengaja kosong; diisi otomatis oleh server jaringan lokal
  siswa-contoh.js            Data contoh (dummy) 30 siswa, dipakai bila daftar siswa asli belum disimpan
  data-lokal/                (muncul sendiri) data siswa mode jaringan lokal. JANGAN diunggah ke GitHub.

  Jangan memindahkan file ke folder lain. Folder lib dan server harus tetap ada.


BAGIAN 2. MENGUNGGAH E-MODULE KE GITHUB PAGES
---------------------------------------------
  1. Masuk ke github.com, lalu buat repository baru (misalnya: vivabiology), pilih
     Public.
  2. Tekan "uploading an existing file", lalu seret SEMUA isi folder ini (termasuk
     folder lib dan server). Tekan "Commit changes".
  3. Buka Settings > Pages. Pada "Branch" pilih main dan folder / (root), lalu Save.
  4. Tunggu 1–2 menit. Alamat E-Module tampil di halaman itu, misalnya
     https://namaakun.github.io/vivabiology/
     Portal Guru ada di alamat yang sama ditambah guru.html, atau tekan tombol
     "Portal Guru" di kanan atas E-Module (urutannya: "Portal Siswa",
     "Portal Guru", "♿ Aksesibilitas").
  5. Setiap kali memperbarui file, naikkan nomor versi di sw.js
     (misalnya dari '...-v2-35' menjadi '...-v2-36') agar perangkat siswa mengambil
     versi terbaru.


BAGIAN 3. MEMASANG SERVER GOOGLE SHEET (DISARANKAN)
---------------------------------------------------
Tanpa server, data hanya tersimpan di perangkat masing-masing. Dengan server, data
semua siswa terkumpul di satu Google Sheet dan dapat dilihat dari Portal Guru di
perangkat mana pun.

  1. Buka sheets.new untuk membuat Google Spreadsheet baru.
  2. Pilih Ekstensi > Apps Script. Hapus isi editor, lalu tempel seluruh isi file
     server/Code.gs.
  3. Password bawaan guru123 (const PASSWORD_GURU). Tidak perlu diubah di sini:
     setelah masuk, ganti lewat Portal Guru > ⚙ Pengaturan > Simpan password.
     Simpan.
  4. Pilih Terapkan > Deployment baru > (ikon roda gigi) Aplikasi web.
       Jalankan sebagai : Saya
       Yang memiliki akses : Siapa saja (Anyone)
     Tekan Terapkan, lalu izinkan akses (Advanced > Go to ... > Allow).
  5. Salin URL aplikasi web (berakhiran /exec).
  6. Buka index.html dan guru.html (bisa langsung di GitHub dengan ikon pensil),
     cari baris  window.VIVA_API_URL = '';  lalu tempel URL di antara tanda kutip.
     Simpan (Commit) dan naikkan versi sw.js.
  7. Setiap kali Code.gs diganti: Terapkan > Kelola deployment > ✏ Edit >
     Versi: Versi baru > Terapkan. URL tidak berubah.

  Google Sheet akan berisi tab: "Aktivitas Siswa" (semua aktivitas, termasuk NISN),
  "Daftar Siswa", "Bank Soal", dan "Arsip ..." (cadangan setelah Reset).


BAGIAN 4. MASUK KE PORTAL GURU
------------------------------
  1. Buka E-Module, lalu tekan "Portal Guru" di kanan atas Beranda (atau buka
     guru.html).
  2. Jendela "Portal Guru" muncul. Isi NAMA GURU (wajib, misalnya
     "Leonardus, S.Pd.") dan PASSWORD GURU, lalu tekan "Masuk Portal Guru".
     Portal Guru langsung terbuka tanpa perlu mengetik ulang. Nama guru tampil
     di samping judul Portal Guru dan otomatis terisi saat masuk berikutnya
     di perangkat yang sama.
     Password bawaan Portal Guru: guru123 (semua mode). Untuk menggantinya:
     Portal Guru > ⚙ Pengaturan > kotak "Password Portal Guru" > isi Password
     baru dan Ulangi password baru > tekan "Simpan password".
       - Server Google Sheet : tersimpan di server (perlu Code.gs terbaru).
       - Jaringan lokal      : tersimpan di server laptop guru.
       - Tanpa server        : tersimpan di browser perangkat ini.
     Tekan ikon mata di ujung kolom password untuk melihat/menyembunyikan
     password yang diketik (juga tersedia pada password baru di Pengaturan).
     Catatan: bila server belum diatur, data yang ditampilkan berasal dari perangkat
     ini saja.
  2a. Membuka E-Module sebagai guru: tekan "← Kembali ke E-Module" di kanan
     atas Portal Guru. Guru langsung masuk ke E-Module (Beranda menyapa
     "Selamat datang, <nama> (Guru)") dan bisa membuka semua halaman tanpa
     mengisi identitas siswa. Aktivitas guru TIDAK dicatat sebagai aktivitas
     siswa. Pretes dan postes hanya bisa dikerjakan siswa. Tombol di kanan atas
     berubah menjadi "← Kembali ke Portal Guru" dan membawa guru kembali ke
     Portal Guru tanpa password. Mode guru
     berakhir saat guru menekan "Keluar" (di Portal Guru atau di Beranda) atau
     menutup tab browser.
  3. Semua fitur Portal Guru ada di MENU SAMPING KIRI, tersusun dalam tiga kelompok:
       - Data & hasil siswa : Ringkasan, Siswa, Kuis, Tebak Fase, Tantangan
                              Eksplorasi 3D, Pretes & Postes, Aksesibilitas, Log Aktivitas
       - Kelola             : Daftar Siswa, Kelola Tes
       - Aksi               : Muat ulang, Export Excel, Cetak/Simpan PDF, Pengaturan,
                              Reset, Keluar
     Di laptop/PC yang di-maximize, menu tampil di kiri; tekan tanda panah "←"
     di atas menu untuk menyembunyikannya, lalu tekan "☰" untuk memunculkannya
     lagi (pilihan ini diingat di perangkat itu). Di HP, tablet,
     atau jendela Restore Down, menu dibuka lewat garis tiga kiri dan tertutup
     otomatis setelah guru memilih fitur (atau tekan ✕ / area gelap / Esc).


BAGIAN 5. MEMASUKKAN DAFTAR SISWA (NAMA, KELAS, NISN)
-----------------------------------------------------
Dengan daftar siswa, siswa tidak perlu mengetik identitas; mereka cukup memilih kelas
dan namanya.

  1. Portal Guru > tab "Daftar Siswa".
  2. Menambah satu per satu: isi Nama lengkap, Kelas, dan NISN (10 angka,
     boleh dikosongkan), lalu
     tekan "Tambahkan".
  3. Menambah banyak sekaligus: di Excel/Google Sheet siapkan tiga kolom berurutan
     Nama | Kelas | NISN, blok semua barisnya, salin (Ctrl+C), tempel (Ctrl+V) di
     kotak "Tempel banyak siswa sekaligus", lalu tekan "Tambahkan dari tempelan".
     Baris judul (Nama, Kelas, NISN) otomatis dilewati. NISN yang sama akan
     diperbarui, bukan digandakan.
  3a. Mengunggah file: tekan "Unggah file (Excel, Word, PDF)" lalu pilih file
     .xlsx, .docx, atau .pdf berisi tabel dengan kolom Nama, Kelas, dan NISN
     (urutan kolom bebas bila ada baris judul; kolom "No" diabaikan). Isi file
     tampil di kotak tempel untuk diperiksa; perbaiki bila perlu, lalu tekan
     "Tambahkan dari tempelan". NISN yang di Excel kehilangan angka 0 di depan
     otomatis dilengkapi menjadi 10 angka. Word tanpa tabel juga bisa, asalkan
     setiap baris berisi Nama, Kelas, NISN yang dipisah tab atau titik koma.
     File .xls/.doc lama perlu disimpan ulang sebagai .xlsx/.docx; PDF hasil
     pindaian (gambar) tidak dapat dibaca.
  4. Mengubah atau menghapus: gunakan tombol ✏ atau 🗑 pada baris siswa.
  5. WAJIB tekan "💾 Simpan daftar siswa" agar daftar muncul di perangkat siswa.
  6. Kolom "Sudah masuk E-Module" menunjukkan siswa yang sudah pernah masuk.
  7. DATA CONTOH (DUMMY): selama guru belum menyimpan daftar siswa asli, E-Module
     memakai 30 data contoh (XII IPA 1, XII IPA 2, XII IPA 3; masing-masing 10
     nama) dari berkas siswa-contoh.js, sehingga siswa sudah bisa memilih kelas
     dan nama. Di tab Daftar Siswa, data contoh ditandai "contoh" dan ada kotak
     kuning penjelasannya. Untuk menggantinya dengan data asli, cukup tambahkan,
     tempel, atau unggah data siswa asli lalu tekan "Simpan daftar siswa": data
     contoh otomatis terhapus. Tombol "Hapus semua data contoh" juga tersedia.
     Catatan: bila daftar siswa disimpan dalam keadaan kosong, data contoh
     muncul lagi. Isi nama dan kelas dummy juga bisa diubah langsung di berkas
     siswa-contoh.js.

  Keamanan data: kepada siswa, NISN hanya ditampilkan 4 angka terakhir
  (contoh ******4568). NISN lengkap hanya terlihat di Portal Guru dan Google Sheet.
  Tanpa server, daftar siswa hanya tersimpan di perangkat tempat guru mengisinya.


BAGIAN 6. MENGATUR TES: DURASI, JUMLAH SOAL
-------------------------------------------
  Pretes dan postes tidak memakai password lagi; siswa memulai tes dengan token
  (lihat Bagian 8).

  1. Portal Guru > tab "Kelola Tes" > kotak "⚙ Pengaturan tes".
  2. Isi durasi tes (menit, awalnya 75), batas
     pelanggaran (awalnya 3), dan jumlah soal yang diujikan.
  3. Cara memilih soal:
       - "Soal nomor 1 s.d. jumlah di atas" (disarankan untuk pretes–postes dan
         N-gain, karena semua siswa mendapat soal yang sama), atau
       - "Acak dari bank untuk setiap siswa".
     Urutan soal dan pilihan jawaban tetap diacak untuk setiap siswa.
  4. Tekan "Simpan pengaturan tes".
  5. Siswa memulai pretes/postes dengan token dari guru (Bagian 8).

  Dengan server, pengaturan berlaku untuk semua perangkat siswa (siswa harus online
  saat menekan Mulai). Tanpa server, simpan pengaturan di setiap komputer
  laboratorium.


BAGIAN 7. MENGELOLA BANK SOAL (TAMBAH, EDIT, HAPUS, UNGGAH PDF/WORD)
--------------------------------------------------------------------
PENTING – awal penggunaan: Bank soal tes dan Bank soal kuis KOSONG, begitu juga
kolom "Jumlah soal yang diujikan/dikerjakan". Selama kosong, siswa melihat pesan
"Soal ... belum disiapkan guru". Isi lewat salah satu cara berikut:
  - Isi Jumlah soal (mis. 12) lalu tekan "Simpan pengaturan": Bank soal langsung
    menampilkan 12 slot kosong bertanda "Belum diisi". Tekan ✏ (atau "＋ Tambah
    soal") untuk mengisi slot, lalu "💾 Simpan bank soal/kuis". Slot yang belum
    diisi tidak diujikan; siswa mendapat soal yang sudah terisi saja.
  - "⬆ Unggah soal (Word/Excel/PDF)", atau "↺ Isi dengan soal bawaan" (24 soal tes: 12 pretes + 12 postes /
    12 soal kuis bawaan E-Module).
  - "Kosongkan daftar soal" (Bank Soal Tes) menghapus seluruh soal di tabel setelah
    konfirmasi; bila jumlah soal yang diujikan sudah diatur, tersisa slot kosong
    sejumlah itu. Perubahan berlaku bagi siswa setelah "💾 Simpan bank soal" (ada
    konfirmasi bila bank disimpan dalam keadaan kosong). Simpan dulu ke Database
    Bank Soal atau unduh bank soal bila soal lama masih diperlukan.
Soal dan pengaturan yang disimpan tetap ada pada penggunaan berikutnya.

Bank Soal Tes menampilkan:
  - Kotak "Keterangan": Mata Pelajaran, Topik Pembelajaran/Materi Pokok, Fase,
    Kelas, dan Capaian Pembelajaran (diambil dari Kelola Pendahuluan).
  - Kolom tabel: No · Tujuan Pembelajaran · Indikator Soal · Keterangan (Aspek
    dan Indikator Kemampuan Visual-Spasial, Model 3D) · Butir Soal · Level
    Kognitif · Kunci · Diujikan · Aksi · Pratinjau.
  - Tombol mata (Pratinjau) langsung membuka halaman 8. Tes E-Module pada soal
    tersebut dalam MODE GURU: tanpa layar penuh, token, timer, atau aturan
    pelanggaran (hanya bisa dibuka setelah masuk Portal Guru). Gunakan
    "Sebelumnya/Berikutnya", centang "Tampilkan kunci & pembahasan" bila perlu,
    lalu "Kembali ke Portal Guru" untuk kembali ke Kelola Tes (perubahan bank
    soal yang belum disimpan tetap ada). Saat tes berlangsung, urutan pilihan
    jawaban diacak untuk setiap siswa.
    Data pratinjau dibawa lewat alamat halaman dan berlaku 2 jam, sehingga
    pratinjau juga berfungsi saat file dibuka langsung dari folder (offline)
    di browser apa pun, termasuk Firefox dan Safari.
  - Editor soal tes memuat isian Tujuan Pembelajaran (pilihan dari Kelola
    Pendahuluan), Indikator Soal, Aspek dan Indikator Kemampuan Visual-Spasial,
    serta Level Kognitif (C1–C6). Pada berkas Word, tulis baris
    "Tujuan Pembelajaran: …", "Indikator Soal: …", "Aspek Kemampuan
    Visual-Spasial: …", "Indikator Kemampuan Visual-Spasial: …", dan
    "Level Kognitif: …" di bawah setiap soal.
  - Kotak "Database Bank Soal" (di bawah Bank Soal Tes, dan di bawah Bank Soal
    Kuis untuk kuis) menyimpan banyak bank soal bernama. Setiap bank soal
    dicatat bersama topik pembelajaran aktif, jumlah soal, serta jumlah soal
    yang diujikan dan cara memilih soal.
    1. Isi Bank Soal Tes, tulis "Nama bank soal", pilih "Soal digunakan untuk"
       (Pretes atau Postes), lalu tekan "Simpan ke database". Nama yang sama
       pada topik yang sama akan menimpa isi lama (ada konfirmasi).
    2. Daftar menampilkan Nama Bank Soal, Topik Pembelajaran, Soal digunakan
       untuk (dapat diubah langsung di tabel), Jumlah Soal, dan waktu disimpan.
       Saring dengan "Tampilkan topik". Database tes dan kuis terpisah.
    3. "Gunakan" langsung memakai bank soal itu pada 8. Tes (beserta jumlah soal
       yang diujikan). Bank soal yang sedang dipakai ditandai "Sedang digunakan".
    4. "Ganti nama" mengubah nama (Enter untuk menyimpan, Esc untuk batal);
       "Hapus" menghapusnya dari database tanpa mengubah bank soal yang dipakai.
    Penyimpanan: Google Sheet tab "Database Bank Soal" (perlu Code.gs terbaru,
    lalu Kelola deployment > Edit > Versi baru > Terapkan), jaringan lokal
    data-lokal/database-bank-soal.json, atau perangkat ini (IndexedDB).

Portal Guru > tab "Kelola Tes" > kotak "📚 Bank soal".

  A. Menambah soal secara langsung
     1. Tekan "＋ Tambah soal".
     2. Isi teks soal, pilihan A–E, pilih kunci (tombol bulat di kiri pilihan),
        pembahasan, dan subtopik.
     3. Model 3D kosong secara bawaan. Pilih "Diperlukan", lalu pilih model
        dari stimulus soal ini (gambar/tabel → 3D, atau GLB/HTML yang
        diunggah) atau dari model/gambar soal lain di bank sebagai referensi.
     4. Centang keterangan arah yang diperlukan (tegak, mendatar, tegak lurus,
        sumbu X/Y/Z) dan isi keterangan istilah (satu per baris, format
        "Istilah: penjelasan").
     5. Perhatikan peringatan panjang pilihan: usahakan semua pilihan sama panjang.
     5a. Gambar referensi (opsional): tekan "Pilih gambar…" (JPG/PNG/WebP), lalu
        isi "Keterangan gambar" agar dapat dibacakan pembaca layar untuk siswa
        tunanetra. Gambar otomatis diperkecil (umumnya 40–120 KB) dan tampil di
        bawah teks soal pada pretes/postes. "Hapus gambar" untuk membuangnya.
     6. Tekan "Simpan ke daftar".
  B. Mengedit soal secara manual: tekan "✎ Edit soal", pilih nomor soal pada daftar
     yang muncul, lalu tekan "Buka editor soal". Ubah isinya, tekan "Simpan ke
     daftar", lalu "💾 Simpan bank soal". Tombol ✏ pada setiap baris juga membuka
     editor yang sama. Menghapus dan mengubah urutan: tombol 🗑, ↑, ↓.
  C. Mengunggah dan mengunduh bank soal (Word .docx · Excel .xlsx · PDF)
     Semua berkas bank soal memakai format TABEL dengan kolom:
       Nomor Soal · Tujuan Pembelajaran (Aspek Kemampuan Visual Spasial,
       Indikator Kemampuan Visual Spasial, Model 3D) · Indikator Soal ·
       Butir Soal · Level Kognitif · Kunci Jawaban · Pembahasan.
     Tabel Bank Soal di Portal Guru: Nomor Soal · Tujuan Pembelajaran ·
     Indikator Soal · Butir Soal · Level Kognitif · Kunci Jawaban · Pembahasan ·
     Diujikan · Aksi · Pratinjau (Aspek, Indikator Kemampuan Visual Spasial, dan
     Model 3D tampil di bawah Tujuan Pembelajaran).
     1. "⬇ Unduh template ▾" lalu pilih Word, Excel, atau PDF untuk contoh isian.
     2. Isi satu soal per baris tabel:
        - Tujuan Pembelajaran: tujuan pembelajaran di baris pertama, lalu baris
          "Aspek Kemampuan Visual-Spasial: …", "Indikator Kemampuan
          Visual-Spasial: …", "Model 3D: …" (nama berkas GLB/HTML yang sudah
          ada di bank, "gambar stimulus (3D)", atau "tanpa"). Model 3D (GLB)
          juga dapat disisipkan langsung di sel Tujuan Pembelajaran atau Butir
          Soal lewat Word/Excel: Sisipkan › Model 3D; aplikasi memasukkannya ke
          soal secara otomatis. Gambar di Butir Soal otomatis dijadikan model
          3D bila tidak ada model lain. Opsional: "Subtopik: …",
          "Istilah: Nama = arti | Nama = arti", "Arah: tegak, mendatar,
          tegak lurus, sumbu XYZ".
        - Butir Soal: teks soal di baris pertama, lalu A. sampai E. masing-masing
          di baris baru. (Excel: Alt+Enter untuk baris baru dalam sel.)
        - Level Kognitif: C1–C6. Kunci Jawaban: A–E.
        - Pembahasan: penjelasan jawaban. Boleh dikosongkan: saat diunggah,
          pembahasan diambil otomatis dari database untuk soal yang sama
          (Database Bank Soal di server/perangkat ini, bank soal yang digunakan,
          bank yang sedang diedit, dan soal bawaan E-Module). Pratinjau memberi
          tanda "otomatis · sumbernya"; soal yang tidak ditemukan tetap kosong.
        Format sebelumnya (kolom Keterangan terpisah, tabel kisi-kisi, atau
        1. soal / A.–E. / Kunci: …) tetap dapat dibaca.
     3. Tekan "⬆ Unggah soal (Word/Excel/PDF)" dan pilih berkas.
     4. Periksa pratinjau, lalu pilih "Tambahkan ke bank soal" atau
        "Ganti seluruh bank soal".
     5. Lengkapi soal bertanda "Belum lengkap" lewat ✏.
     Gambar di dalam berkas Word (di teks soal atau setelah huruf pilihan A.–E.)
     dan gambar yang ditempel pada sel Excel ikut terbaca: gambar soal menjadi
     stimulus, gambar setelah huruf pilihan menjadi pilihan bergambar. Gambar
     tampil di pratinjau dan tabel Bank Soal; tekan "Stimulus 3D" di bawah
     gambar agar aplikasi membuat model 3D-nya (tekan lagi untuk kembali ke 2D),
     lalu "Simpan bank soal". Gambar di dalam PDF belum dapat dibaca.
     Pembahasan yang kosong diambil dari database bila soal yang sama sudah ada;
     bila tidak ada, dibuat otomatis oleh aplikasi.
     "⬇ Unduh bank soal ▾" menampilkan daftar Topik Pembelajaran beserta jumlah
     soalnya; klik salah satu topik, lalu pilih Word (.docx), Excel (.xlsx),
     atau PDF (.pdf). Topik aktif memakai bank yang sedang tampil; topik lain
     diambil dari database topik (atau Database Bank Soal terbaru topik itu).
     Berkas Word dan Excel dapat diunggah kembali tanpa perubahan isi. PDF
     memakai huruf standar, sehingga beberapa simbol khusus diganti (★ → *,
     ↻ → (putar), ✂ → (gunting), − → -). Gambar soal ikut tampil di Word dan
     PDF, tetapi perlu ditambahkan ulang lewat ✏ bila berkas diunggah kembali.
  D. Menekan "↺ Isi dengan soal bawaan" mengembalikan bank ke 24 soal bawaan
     (12 pretes + 12 postes).
  E. WAJIB tekan "💾 Simpan bank soal" agar perubahan berlaku bagi siswa.

  Catatan:
  - Gambar di dalam berkas yang DIUNGGAH tidak ikut diimpor; tambahkan gambar lewat
    ✏ Edit. Setiap soal tetap memakai model 3D dari E-Module.
  - Mode perangkat ini menyimpan bank soal di browser (batas sekitar 5 MB). Untuk
    banyak soal bergambar, gunakan server Google Sheet atau mode jaringan lokal.
    Server Google Sheet perlu Code.gs terbaru (soal bergambar disimpan di beberapa
    sel berurutan). Bila model tidak diisi, model dipilih otomatis menurut kata kunci soal.
  - Berkas .doc lama perlu disimpan ulang sebagai .docx. PDF hasil pindaian tidak
    dapat dibaca; gunakan PDF yang teksnya bisa diblok.
  - Unggah PDF hanya berfungsi bila Portal Guru dibuka dari alamat GitHub Pages.
    Unggah Word berfungsi juga dari berkas di komputer.
  - Siswa yang sedang mengerjakan tes tetap memakai soal saat ia mulai.


BAGIAN 7B. MODUL AJAR GURU
------------------------------
Portal Guru > Kelola > "Modul Ajar" (panel kiri / garis tiga kiri).
  1. Unggah Modul Ajar: isi Judul, pilih Jenis (Modul Ajar/RPP, Kegiatan
     Pembelajaran, LKPD, Bahan Ajar, Media Pembelajaran, Asesmen, Lainnya),
     Keterangan kegiatan (opsional), pilih atau seret berkas (boleh beberapa
     sekaligus), lalu tekan "Unggah Modul Ajar".
  2. Tampilan Modul Ajar: daftar semua berkas. "Tampilkan" membuka isinya
     langsung di Portal Guru (PDF per halaman, gambar, video, teks dan tabel
     Word .docx, teks slide PowerPoint .pptx, tabel Excel .xlsx); "Unduh" untuk
     menyimpan berkas asli; "Hapus" untuk menghapus.
  Tempat penyimpanan:
     - Google Sheet: berkas di Google Drive guru (folder "VIVABIOLOGY Perangkat
       Ajar"), daftarnya di tab "Modul Ajar". Perlu Code.gs terbaru; saat
       membuat Versi baru, izinkan akses Google Drive. Maks. 25 MB per berkas.
     - Jaringan lokal: data-lokal/perangkat-ajar di laptop guru (maks. 25 MB).
     - Tanpa server: di browser perangkat itu saja (maks. 60 MB per berkas).


BAGIAN 7C. KELOLA: PENDAHULUAN, TOPIK PEMBELAJARAN, MODUL AJAR
------------------------------------------------------------------
Menu Portal Guru > KELOLA (tepat di bawah nama guru), urutannya:
Pendahuluan, Topik Pembelajaran, Modul Ajar, Daftar Siswa, Kelola Kuis,
Kelola Tes.

Draf otomatis: isian di semua fitur Kelola (Pendahuluan, Topik Pembelajaran,
Modul Ajar, Daftar Siswa, Kelola Kuis, Kelola Tes) tetap tersimpan sebagai draf
di perangkat ini walaupun guru berpindah halaman, membuka E-Module, atau
memuat ulang Portal Guru sebelum menekan Simpan. Draf dihapus otomatis setelah
isian berhasil disimpan atau saat guru berganti topik pembelajaran.

A. Pendahuluan (tombol "Simpan" di kanan bawah; Indikator Ketercapaian Tujuan
   Pembelajaran dan Alur Tujuan Pembelajaran boleh dikosongkan, kolom lain wajib)
   Nama Penyusun, Nama Kurikulum (pilihan Kurikulum Merdeka), Mata Pelajaran
   (pilihan Biologi), Fase (A–F), Kelas (I–XII), Materi Pokok (terisi otomatis
   dari Topik Pembelajaran), Alokasi Waktu, Capaian Pembelajaran, Tujuan
   Pembelajaran (satu per baris), Indikator Ketercapaian Tujuan Pembelajaran
   (format "IKTP 1 | Indikator", satu indikator per baris), Alur Tujuan
   Pembelajaran (format "1 | Fokus topik | Output").
   Bila Alur Tujuan Pembelajaran dikosongkan, bagian I tidak ditampilkan di
   E-Module; bila Indikator Ketercapaian dikosongkan, bagian H hanya memuat
   tabel kemampuan visual-spasial (topik Pembelahan Sel) atau disembunyikan.
   Setelah disimpan, halaman 2. Pendahuluan E-Module menyesuaikan: Identitas
   E-Module, CP, TP, H. Indikator Ketercapaian Tujuan Pembelajaran (beserta
   tabel "Aspek, Indikator, dan Implementasi Kemampuan Visual Spasial" untuk
   topik Pembelahan Sel), dan I. Alur Tujuan Pembelajaran.

B. Topik Pembelajaran (topik bawaan: Pembelahan Sel)
   - Tombol "Pilih Topik Pembelajaran ▾" (paling atas): klik untuk melihat
     daftar Judul Topik Pembelajaran/Materi Pokok yang tersimpan; pilih satu
     untuk mengganti seluruh isi E-Module (isi topik yang sedang dipakai
     disimpan dulu secara otomatis).
   - Unggah Materi: isi "Judul Topik Pembelajaran/Materi Pokok" (otomatis menjadi
     Materi Pokok di Pendahuluan), pilih Jenis (slide, PDF ringkasan/handout,
     video, gambar, Aktivitas 3D interaktif .html, Rangkuman .docx, audio, atau
     tautan YouTube/PhET) dan halaman tujuan (Materi, Simulasi 3D, Tantangan
     Eksplorasi 3D, atau Rangkuman), lalu "Unggah Materi". Judul tiap materi
     mengikuti nama berkasnya.
   - Tombol "Simpan" (kanan bawah): menyimpan SEMUA isi Kelola (Pendahuluan,
     materi, bank soal kuis + pengaturan, bank soal tes + pengaturan) sebagai
     satu data di database dengan judul topik tersebut, lalu langsung dipakai di
     E-Module. Topik Pembelahan Sel menampilkan juga isi bawaan E-Module; topik
     lain hanya menampilkan materi yang diunggah guru.

C. Modul Ajar
   - Unggah dan tampilkan berkas modul ajar (RPP, LKPD, dll.).
   - Tombol "Pilih Modul Ajar ▾" (paling atas): klik untuk melihat modul ajar
     yang sudah diunggah untuk topik yang sedang digunakan, lalu pilih untuk
     menampilkannya.

Penyimpanan: Google Sheet (tab "Topik Pembelajaran", "Bahan Ajar Info",
"Bahan Ajar"; berkas di Google Drive; perlu Code.gs terbaru dan izin Google
Drive), jaringan lokal (data-lokal/topik-pembelajaran.json dan folder
bahan-ajar), atau tanpa server (hanya di perangkat guru).


BAGIAN 6B. MEDIA SOAL DAN MODEL 3D DARI GAMBAR (TES & KUIS)
-----------------------------------------------------------
Di editor soal (✏ pada Bank Soal Tes atau Bank Soal Kuis):
  - Stimulus soal: "Pilih gambar…" (foto, diagram, grafik) dan/atau "Tabel
    stimulus" (satu baris per baris tabel, kolom dipisah tanda |, baris pertama
    = judul kolom). Tekan "Buat model 3D" agar gambar/tabel itu tampil sebagai
    model 3D yang dapat diputar siswa (Depan, Miring, Samping, ↻ 90°, ＋/－,
    seret, atau tombol panah). Tekan lagi untuk kembali ke tampilan 2D.
    Gambar yang dijadikan 3D selalu dimasukkan sendiri oleh guru; aplikasi
    membuat relief 3D dari gambar itu (bagian yang berbeda dari latar dibuat
    timbul).
  - "+ Tambah Berkas (PNG/JPG/GLB/HTML)" pada stimulus dapat dipakai berkali-
    kali atau memilih beberapa berkas sekaligus; setiap GLB/HTML berikutnya
    menjadi model 3D tambahan pada soal yang sama.
    Model pertama menjadi Model 3D 1, berikutnya Model 3D 2, 3, dst.; setiap
    model dapat dihapus sendiri-sendiri. Siswa melihat semua model itu
    berurutan dan dapat memutar masing-masing.
  - Rotasi 90°: setiap model 3D di tes dan kuis memiliki tombol ↻ 90°
    (searah jarum jam). Yang berputar hanya model 3D-nya; tombol, label
    halaman, dan tata letak tetap. Untuk halaman HTML 3D, bilah di bawahnya
    berisi "↻ 90°" dan "Atur ulang" (pada halaman three.js model diputar
    pada arah pandang kamera; pada halaman lain bidang gambar 3D beserta
    labelnya yang diputar). Model 3D kecil pada pilihan jawaban memiliki
    tombol "↻ 90°" di pojok kiri atas; menekannya tidak memilih jawaban.
  - Pilihan jawaban A–E: selain teks, setiap pilihan dapat diberi berkas
    lewat ikon gambar di kanan kotak teks pilihan ("+ Tambah Berkas
    (PNG/JPG/GLB/HTML)").
      PNG/JPG/WebP  gambar; tekan "Buat 3D" agar tampil sebagai model 3D
                    kecil yang dapat diputar (seret).
      GLB           model 3D siap pakai (maks. 2 MB per pilihan), langsung
                    tampil sebagai model 3D yang dapat diputar.
      HTML          halaman 3D interaktif (maks. 1,5 MB), dijalankan dalam
                    bingkai terisolasi.
    Teks pilihan boleh dikosongkan bila ada media; sistem memberi keterangan
    otomatis untuk pembaca layar. Media pilihan tampil di kuis, pretes, dan
    postes, juga saat urutan pilihan diacak.
  - Unggah soal (Word/Excel/PDF): gambar atau model 3D (Word/Excel:
    Sisipkan › Model 3D) yang ditempatkan setelah "A." atau di bawah teks
    pilihan otomatis menjadi media pilihan itu. Pada PDF, gambar dalam tabel
    ikut terbaca (model 3D tidak dapat disimpan di PDF; tulis nama berkasnya,
    mis. "A. model.glb", bila model itu sudah ada di bank).
  - Model 3D: kosong secara bawaan. Pilih "Diperlukan", lalu pilih sumber
    model: gambar/tabel stimulus soal ini, GLB/HTML yang diunggah, atau
    model/gambar soal lain di bank (referensi). Daftar model bawaan tidak
    lagi ditawarkan; soal lama yang memakai model bawaan menampilkan
    pilihan "Model bawaan sebelumnya" dan tidak dipakai bila diganti.
    Pilih "Tidak diperlukan" bila soal tanpa model 3D.
  - "Pilih berkas (PNG/JPG · GLB · HTML)…" pada stimulus menerima:
      PNG/JPG/WebP  gambar biasa (dapat dijadikan 3D dengan "Buat model 3D");
      GLB           model 3D siap pakai (glTF biner, maks. 3 MB, tanpa kompresi
                    Draco/Meshopt) — langsung tampil sebagai model 3D yang dapat
                    diputar, lengkap dengan warna dan tekstur;
      HTML          halaman 3D interaktif (maks. 1,5 MB), dijalankan dalam
                    bingkai terisolasi sehingga tidak dapat membaca data E-Module.
                    Pustaka yang dimuat dari internet hanya berjalan saat online.
    Model GLB/HTML berlaku untuk soal tes (pretes/postes) maupun kuis.
  - Pembahasan boleh dikosongkan: saat disimpan, aplikasi menyusun pembahasan
    otomatis dari kunci, isi pilihan, aspek dan indikator kemampuan
    visual-spasial, indikator soal, model 3D/stimulus, dan istilah. Tombol
    "Buat pembahasan otomatis" menampilkannya lebih dulu di editor. Pembahasan
    otomatis diberi tanda "otomatis" di tabel; periksa dan sempurnakan lewat ✏.
  Semua media tampil di 8. Tes, 7. Kuis, dan pratinjau 👁. Media pada pilihan
  dan stimulus tabel tidak ikut ke berkas unduhan Word/Excel/PDF (hanya teks
  keterangannya); tambahkan ulang lewat ✏ bila berkas diunggah kembali.
  Bila perangkat siswa tidak mendukung WebGL, gambar/tabel tampil 2D biasa.

BAGIAN 7A. KELOLA KUIS (SISTEMNYA SAMA DENGAN KELOLA TES)
--------------------------------------------------------
Portal Guru > garis tiga kiri / panel kiri > KELOLA > "Kelola Kuis".
  1. Pengaturan kuis: jumlah soal yang dikerjakan siswa dan cara memilih soal
     (soal nomor 1 s.d. jumlah, atau acak dari bank untuk setiap siswa), lalu
     tekan "Simpan pengaturan kuis". KKM kuis tetap diatur di ⚙ Pengaturan.
  2. Bank Soal Kuis kini sama dengan Bank Soal Tes: tabel Nomor Soal ·
     Tujuan Pembelajaran · Indikator Soal · Butir Soal · Level Kognitif ·
     Kunci Jawaban · Pembahasan · Dikerjakan · Aksi · Pratinjau (👁 membuka
     7. Kuis dalam mode guru), tombol "＋ Tambah soal", "✎ Edit soal",
     "⬆ Unggah soal (Word/Excel/PDF)", "⬇ Unduh bank kuis ▾", "⬇ Unduh
     template ▾", "↺ Isi dengan soal bawaan", "Kosongkan daftar soal", serta
     kotak Database Bank Soal Kuis.
  3. Editor soal kuis memakai kolom yang sama dengan tes: Tujuan Pembelajaran,
     Indikator Soal, Aspek dan Indikator Kemampuan Visual-Spasial, Level
     Kognitif, model 3D, keterangan arah/istilah, stimulus, dan pembahasan.
     Aspek pada soal kuis lama (mis. "1. Orientasi Spasial") otomatis
     disesuaikan saat soal dibuka di editor.
  4. Tekan "💾 Simpan bank kuis" agar berlaku bagi siswa. Nilai kuis =
     jumlah benar ÷ jumlah soal × 100.
  5. Tab "Kuis" menampilkan jawaban dan analisis butir per soal; kunci mengikuti
     soal yang benar-benar diterima setiap siswa (aman walau soal diubah/diacak).
  Dengan server, bank kuis tersimpan di server (Google Sheet: tab "Bank Kuis";
  jaringan lokal: data-lokal/bank-kuis.json). Untuk Google Sheet, tempel ulang
  Code.gs terbaru lalu buat Versi baru.


BAGIAN 8. TOKEN TES (5 HURUF, BERGANTI SETIAP 5 MENIT)
------------------------------------------------------
  1. Portal Guru > tab "Kelola Tes" > kotak "🔑 Token tes". Token aktif dan sisa
     waktunya tampil di sana.
  2. "Wajibkan token ..." tercentang sejak awal: token diperlukan untuk memulai tes
     dan untuk masuk kembali setelah keluar atau melanggar. Bila centang dihapus,
     siswa dapat langsung memulai tes tanpa token.
  3. Tampilkan layar token (misalnya lewat proyektor) atau bacakan tokennya.
     Token berganti otomatis setiap 5 menit; token sebelumnya masih diterima hingga
     5 menit berikutnya.
  4. Tekan "🔀 Acak token" untuk langsung membuat token baru dan membatalkan token
     lama (misalnya bila token telanjur tersebar). Tombol "📋 Salin" menyalin token.

  Pretes dan postes tidak memakai password. Setelah token diterima, siswa langsung
  menekan Mulai Pretes atau Mulai Postes.
  Catatan: fitur ini memerlukan Code.gs terbaru (tempel ulang dan buat Versi baru).
  Tanpa server, token hanya berlaku di perangkat tempat guru membuka Portal Guru.
  Dengan server, siswa harus online saat memasukkan token.


BAGIAN 9. ALUR SISWA
--------------------
  Tampilan garis tiga (selalu di HP dan tablet; di laptop/PC hanya bila jendela
  browser tidak di-maximize, yaitu setelah menekan tombol Restore Down):
     - Garis tiga di KIRI atas membuka menu halaman 1. Beranda sampai 8. Tes.
     - Garis tiga di KANAN atas membuka Portal Siswa, Portal Guru, dan
       Aksesibilitas (beserta nama siswa yang sedang masuk).
     Tutup menu dengan ✕, dengan menyentuh area gelap, atau tombol Esc.
     Di laptop/PC dengan jendela browser di-maximize (atau layar penuh/F11),
     tab 1–8 dan tombol portal tampil seperti biasa di bagian atas.
     Portal Guru mengikuti aturan yang sama: garis tiga KIRI berisi semua fitur
     Portal Guru (Ringkasan s.d. Keluar); garis tiga KANAN berisi
     "Kembali ke E-Module" dan Aksesibilitas.

  A. Masuk E-Module
     1. Buka alamat E-Module. Yang tampil pertama hanya sampul (Beranda).
        Tekan "Portal Siswa" di kanan atas; jendela "Identitas Siswa"
        muncul. Bila siswa langsung menekan tombol di sampul (misalnya
        "Mulai Belajar") sebelum mengisi identitas, jendela yang sama muncul dan
        siswa langsung dibawa ke halaman tujuan setelah masuk. Tombol "Batal"
        atau ✕ menutup jendela dan kembali ke sampul.
     2. Bila guru sudah membuat daftar siswa: jendela langsung menampilkan pilihan
        Kelas dan Nama dari daftar guru. Siswa cukup memilih kelas, lalu memilih
        namanya, dan menekan "Masuk ke E-Module" (tanpa mengetik apa pun).
        Siswa TIDAK perlu mengisi NISN; NISN diambil otomatis dari daftar guru.
        Daftar muncul di semua perangkat siswa bila memakai server Google Sheet
        atau mode jaringan lokal (Bagian 13). Tanpa server, daftar hanya muncul
        di perangkat tempat guru mengisinya.
     3. Bila nama siswa tidak ada di daftar, jendela menampilkan petunjuk
        "Tidak Terdaftar → Lapor Guru": siswa melapor kepada guru. Guru
        menambahkan nama siswa di Portal Guru > Daftar Siswa lalu menekan
        "Simpan daftar siswa". Daftar di jendela siswa diperbarui otomatis
        setiap 15 detik (dengan server), lalu siswa memilih namanya. (Bila guru belum membuat daftar sama sekali, jendela
        menampilkan isian Nama lengkap dan Kelas untuk diketik.)
        Jendela Identitas Siswa tidak lagi memuat tombol Portal Guru; guru
        membuka Portal Guru dari tombol di kanan atas E-Module.
     4. Di kanan atas Beranda (di HP: bersusun di kanan atas, sejajar logo)
        ada tiga tombol berurutan: "Portal Siswa"
        (membuka identitas siswa untuk dilihat atau diganti), "Portal Guru",
        dan "♿ Aksesibilitas". Di halaman lain, tempat tombol Portal Siswa
        menampilkan nama siswa; klik untuk mengganti identitas. Tombol
        "⎋ Keluar" ada di Beranda.
  B. Belajar: Pendahuluan, Materi, Simulasi 3D (termasuk Tebak Fase), Tantangan
     Eksplorasi 3D, Rangkuman. Semua aktivitas tercatat untuk guru.
  Tautan rujukan: kalimat yang menyebut bagian atau fitur lain (misalnya
     "Pendahuluan, bagian D", "Tantangan Eksplorasi 3D no. 4", "Pertemuan 2",
     "Kuis", "Aksesibilitas") tampil bergaris bawah. Klik untuk langsung membuka
     bagian tersebut; bagian tujuan terbuka dan diberi bingkai sejenak.
     Warna E-Module memakai palet inklusif: kontras teks sesuai standar WCAG AA,
     status jawaban tidak hanya dibedakan dengan warna (Benar = ✓ + garis utuh,
     Salah = ✗ + garis putus-putus, Dipilih = ● + garis tebal), dan tanpa warna
     mencolok agar nyaman bagi siswa buta warna, low vision, maupun yang peka
     terhadap rangsangan visual.
  C. Kuis (7. Kuis): tekan "Mulai Kuis", kerjakan 12 soal bermodel 3D, tekan
     "Periksa Jawaban". Waktu pengerjaan tampil di bagian atas halaman (tetap
     terlihat saat menggulir) dan di bagian bawah, di samping tombol Periksa
     Jawaban. "Ulangi Kuis" atau "Keluar" mengembalikan waktu ke nol.
  D. Pretes/Postes (8. Tes, atau tombol "Mulai Pretes"/"Mulai Postes" di Beranda)
     1. Baca petunjuk dan tata tertib, lalu centang pernyataan kejujuran.
     2. Ketik token dari guru di kolom "🔑 Token tes", tekan "Masukkan token".
     3. Tekan "Mulai Pretes (Layar Penuh)" atau "Mulai Postes (Layar Penuh)",
        lalu tekan "Mulai sekarang (layar penuh)". Bila token sudah diterima,
        password tidak diminta. Bila guru tidak memakai token, masukkan password
        pretes/postes dari guru.
        Selama tes, layar menampilkan satu tanda air diagonal berisi nama,
        kelas, dan NISN siswa.
     4. Kerjakan soal (putar, perbesar, dan perkecil model 3D sesuai kebutuhan),
        lalu tekan "Kumpulkan jawaban". Nilai dan pembahasan langsung tampil.
     5. Bila keluar dari layar penuh, berpindah tab/aplikasi, memuat ulang halaman,
        atau melakukan pelanggaran lain, tes terkunci. Siswa melanjutkan dengan
        memasukkan token terbaru dari guru. Waktu tetap berjalan dan pelanggaran
        tetap tercatat; pada pelanggaran ke-3 (atau sesuai batas) jawaban otomatis
        dikumpulkan.
  E. Aksesibilitas: tombol "♿ Aksesibilitas" di kanan atas (juga di formulir
     identitas dan di layar tes) berisi narasi audio dengan teks berjalan, ukuran
     teks, kontras tinggi, spasi lega, dan pengurangan animasi.


BAGIAN 10. MEMANTAU HASIL, EXPORT, CETAK, RESET
-----------------------------------------------
  1. Tekan "🔄 Muat ulang" untuk mengambil data terbaru (atau aktifkan muat ulang
     otomatis di ⚙ Pengaturan).
  2. Gunakan filter kelas, tanggal, dan nama di bagian atas.
  2a. Ringkasan > "Capaian nilai": nilai tertinggi dan terendah untuk Kuis, Pretes,
     dan Postes beserta nama dan kelas siswanya, serta diagram pie jumlah dan
     persentase siswa tuntas (hijau toska, polos) dan belum tuntas (kuning,
     bergaris) menurut KKM. Kuis memakai nilai terbaik tiap siswa; pretes/postes
     memakai pengumpulan terakhir.
  3. Tab Siswa: rekap per siswa (dengan NISN). Klik nama untuk melihat linimasa
     belajar, jawaban kuis, tantangan, dan tes.
  4. Tab Pretes & Postes: statistik, N-gain, capaian, penguasaan subtopik, rekap per
     siswa, catatan pelanggaran, dan analisis butir soal.
  5. "⬇ Export Excel (.xlsx)" mengunduh semua rekap dalam satu berkas.
  6. "🖨 Cetak / Simpan PDF": pilih tab aktif atau laporan lengkap, lalu pilih
     printer atau "Simpan sebagai PDF".
  7. "🗑 Reset": hapus data di perangkat ini dan/atau di server (data server
     dicadangkan dulu ke tab "Arsip ..."). Ketik RESET untuk konfirmasi.


BAGIAN 11. JADWAL PEMAKAIAN DI KELAS (RINGKAS)
---------------------------------------------
  Sebelum pembelajaran
    [ ] Unggah folder ke GitHub Pages dan pasang server (Bagian 2–3).
    [ ] Isi dan simpan daftar siswa (Bagian 5).
    [ ] Atur password, durasi, dan jumlah soal; periksa bank soal (Bagian 6–7).
    [ ] Centang "Wajibkan token" (Bagian 8).
    [ ] Uji coba satu akun siswa dari awal sampai tes, lalu Reset.
  Pertemuan awal
    [ ] Siswa masuk memilih namanya, lalu mengerjakan Pretes dengan token
        (tanpa password).
  Pertemuan pembelajaran
    [ ] Siswa belajar Materi, Simulasi 3D, Tantangan, Rangkuman, dan Kuis.
  Pertemuan akhir
    [ ] Siswa mengerjakan Postes dengan token (tanpa password).
    [ ] Guru memeriksa tab Pretes & Postes, lalu Export Excel / Cetak PDF.


BAGIAN 12. PEMECAHAN MASALAH
----------------------------
  - Daftar siswa tidak muncul di perangkat siswa: pastikan sudah "Simpan daftar
    siswa", window.VIVA_API_URL di index.html sudah terisi, versi sw.js dinaikkan,
    dan perangkat siswa online saat membuka E-Module.
  - "Token salah atau sudah kedaluwarsa": minta siswa mengetik token yang sedang
    tampil di Portal Guru (5 huruf kapital).
  - "Perangkat harus terhubung ke internet untuk memeriksa token": sambungkan
    perangkat siswa ke internet, lalu coba lagi.
  - "Aksi tidak dikenal" atau fitur baru tidak tersimpan ke server: Code.gs belum
    diperbarui dengan Versi baru (Bagian 3 langkah 7).
  - Unggah PDF gagal: buka Portal Guru dari alamat GitHub Pages, atau gunakan Word.
  - Simulasi mitosis/meiosis tidak tampil: buka sekali saat online; perangkat perlu
    mendukung WebGL 2 (lihat tab Aksesibilitas di Portal Guru).


BAGIAN 13. MODE JARINGAN LOKAL (NODE.JS): TES DI DAERAH TANPA INTERNET
-----------------------------------------------------------------------
  Pada mode ini laptop guru menjadi "server". E-Module, Portal Guru, kuis, dan
  pretes/postes dibuka siswa dari laptop guru melalui Wi-Fi/hotspot setempat.
  INTERNET TIDAK DIPERLUKAN. Yang diperlukan hanya jaringan lokal, yaitu:
    - router Wi-Fi biasa (tanpa paket internet pun bisa), disarankan untuk 20-45 siswa; atau
    - hotspot HP dengan data seluler DIMATIKAN (umumnya hanya 8-15 perangkat); atau
    - hotspot laptop guru (Windows: Pengaturan > Jaringan > Hotspot seluler).
  Semua data siswa tersimpan di laptop guru (folder data-lokal), bukan di Google Sheet.

  A. Persiapan (cukup sekali, saat masih ada internet)
     1. Pasang Node.js versi LTS dari https://nodejs.org (Windows: file .msi, klik Next
        sampai selesai). Simpan juga file penginstalnya di flashdisk untuk laptop lain.
     2. Salin seluruh folder E-Module ini ke laptop guru (misalnya ke Dokumen).
     3. Klik dua kali UNDUH-PUSTAKA-3D.bat. Pustaka 3D (Three.js) disimpan ke folder
        lib/three sehingga Simulasi Mitosis dan Meiosis bisa dibuka tanpa internet.
        (Kuis, pretes, postes, dan Simulasi Struktur Kromosom tidak memerlukan langkah ini.)
     4. Klik dua kali IZINKAN-FIREWALL.bat lalu pilih "Yes". Ini mengizinkan HP/laptop
        siswa tersambung ke laptop guru (port 3000-3009).

  B. Menjalankan tes di kelas
     1. Nyalakan router/hotspot, lalu sambungkan LAPTOP GURU ke jaringan itu.
     2. Klik dua kali JALANKAN-SERVER.bat. Jendela hitam muncul dan menampilkan:
          Portal Guru (laptop ini) : http://localhost:3000/guru.html
          Alamat untuk SISWA       : http://192.168.x.x:3000/
        JANGAN menutup jendela ini selama siswa belajar atau mengerjakan tes.
        (macOS/Linux: jalankan jalankan-server.command, atau ketik  node server.js)
     3. Di laptop guru, buka Chrome/Edge ke http://localhost:3000/guru.html, lalu masuk
        dengan nama guru dan password guru (awalnya guru123).
     4. Di Portal Guru muncul kotak kuning "Alamat untuk siswa", misalnya
        http://192.168.1.7:3000/ . Tulis alamat itu di papan tulis atau tekan "Salin".
     5. Siswa menyambungkan HP/laptop ke Wi-Fi/hotspot yang SAMA, membuka Chrome, lalu
        mengetik alamat tersebut. Siswa masuk lewat "Portal Siswa" seperti biasa.
     6. Daftar siswa, token, pengaturan tes, dan bank soal diatur di Portal Guru seperti
        biasa (Bagian 5-8). Semuanya tersimpan di laptop guru.
     7. Hasil siswa langsung masuk ke Portal Guru. Tekan "🔄 Muat ulang" untuk melihat
        data terbaru, lalu "⬇ Export Excel" untuk menyimpan laporan.
     8. Setelah selesai, tutup jendela server (atau tekan Ctrl + C).

  B2. Mengubah alamat secara manual
     Alamat untuk siswa terdeteksi otomatis. Bila yang tampil salah (misalnya laptop
     punya beberapa jaringan), guru bisa mengisinya sendiri:
     1. Di kotak kuning "Alamat untuk siswa", tekan "✏ Ubah".
     2. Ketik alamat, misalnya 192.168.1.7:3000 (http:// boleh tidak ditulis).
     3. Tekan "Uji". Bila muncul "✅ Terhubung ke server ini", tekan "Simpan".
        Alamat ini tampil untuk semua guru dan di jendela server berikutnya.
     4. Tekan "Otomatis" untuk kembali ke alamat yang terdeteksi.
     Lewat ⚙ Pengaturan > "Mode jaringan lokal (Node.js)" guru juga bisa:
     - Mengisi "Alamat server lokal guru" lalu menekan "Uji koneksi" dan "Hubungkan".
       Berguna bila guru.html dibuka dari tempat lain (misalnya file di laptop atau
       laptop guru kedua di jaringan yang sama): isi http://localhost:3000 atau
       alamat laptop server, misalnya http://192.168.1.7:3000. "Putuskan" kembali
       ke mode biasa. Catatan: Portal Guru yang dibuka dari GitHub Pages (https)
       hanya bisa terhubung ke http://localhost:3000, karena browser memblokir
       alamat http lain dari halaman https.
     - Mengubah "Port server" (misalnya 3005). Port baru dipakai setelah jendela
       server ditutup lalu JALANKAN-SERVER.bat diklik lagi; alamat siswa ikut
       berubah, jadi periksa lagi kotak "Alamat untuk siswa".

  C. Penting diketahui
     - Password guru di mode ini diganti lewat Portal Guru > ⚙ Pengaturan > Simpan password
       (berlaku untuk server di laptop itu). Tersimpan di data-lokal/pengaturan.json.
     - Data aktivitas tersimpan di data-lokal/aktivitas.jsonl dan tetap ada walaupun
       server ditutup atau laptop dimatikan. "Reset" di Portal Guru memindahkan data ke
       file arsip-<tanggal>.jsonl di folder yang sama, tidak menghapusnya.
     - Data mode jaringan lokal TERPISAH dari Google Sheet. Untuk menggabungkan, Export
       Excel dari masing-masing Portal Guru.
     - Jangan mengunggah folder data-lokal ke GitHub (berisi nama dan NISN siswa).
     - Bila port 3000 sedang dipakai program lain, server otomatis memakai 3001, 3002, dst.
       Selalu gunakan alamat yang tampil di jendela server/Portal Guru.
     - Alamat IP bisa berubah setiap kali laptop tersambung ulang. Periksa lagi kotak
       "Alamat untuk siswa" setiap sesi.

  D. Bila siswa tidak bisa membuka alamat
     - Pastikan HP siswa dan laptop guru tersambung ke Wi-Fi/hotspot yang SAMA.
     - Jalankan IZINKAN-FIREWALL.bat (sekali), lalu coba lagi.
     - Ketik alamat lengkap dengan "http://" dan nomor port, misalnya http://192.168.1.7:3000/
     - Matikan data seluler HP siswa agar HP tidak mencari alamat lewat internet.
     - Pada beberapa router, fitur "AP isolation / client isolation" harus dimatikan.
     - Bila laptop punya beberapa jaringan (misalnya VirtualBox), pakai alamat yang sesuai
       dengan Wi-Fi/hotspot; alamat lain ditampilkan di baris "Jaringan lain".


LAMPIRAN A. KUNCI JAWABAN PRETES DAN POSTES (12 + 12 SOAL)
----------------------------------------------------------
Sumber: Instrumen Tes Kemampuan Visual-Spasial (lembar validasi ahli, 12 butir, C4–C5).
Pretes dan postes memakai soal paralel yang berbeda dengan kisi-kisi yang sama. Di bank soal,
setiap soal diberi tanda "Pretes" atau "Postes" (kolom Nomor Soal) dan hanya muncul pada tes
tersebut; soal tanpa tanda dipakai pada keduanya. Urutan soal diacak untuk setiap siswa. Urutan
pilihan juga diacak, kecuali soal yang pilihannya merujuk label gambar (no. 3, 7, 12).
Huruf di bawah adalah kunci menurut urutan pilihan pada bank soal (tes-soal.js).

PRETES
  No  Kunci  Aspek                  Jawaban benar
   1   E     Orientasi Spasial      dua kelompok kromatid di kiri dan kanan, spindel memanjang di tengah
   2   E     Orientasi Spasial      K3 saja, bidang pandang yang segaris sumbu spindel.
   3   B     Rotasi Mental          A dan E.
   4   C     Rotasi Mental          salah; setelah diputar A memang tampak di bawah, tetapi A tetap satu k
   5   E     Persepsi Spasial       proses pembelahan sel berpotensi terhenti karena kedua homolog pada bi
   6   D     Persepsi Spasial       kromatid kiri berpindah 9 µm ke kiri, jaraknya ke kutub P berkurang 7 
   7   C     Visualisasi Spasial    gambar pilihan C
   8   C     Visualisasi Spasial    anafase dengan sumbu spindel sejajar arah kiri–kanan (sumbu x)
   9   B     Hubungan Spasial       kinetokor (3) menghadap kutub P, sedangkan kinetokor kromatid saudaran
  10   C     Hubungan Spasial       kurang tepat karena spindel hanya dihasilkan pada salah satu kutub saj
  11   B     Transformasi Spasial   Hasil simulasi 1: AB dan ab; Hasil simulasi 2: Ab dan aB
  12   A     Transformasi Spasial   gambar pilihan A
Ringkas: 1E 2E 3B 4C 5E 6D 7C 8C 9B 10C 11B 12A

POSTES
  No  Kunci  Aspek                  Jawaban benar
   1   B     Orientasi Spasial      kromatid membentuk lingkaran di tengah, kedua kutub tampak bertumpuk
   2   C     Orientasi Spasial      K1 dan K3, bidang pandang yang tegak lurus sumbu spindel.
   3   D     Rotasi Mental          E dan B.
   4   B     Rotasi Mental          salah; setelah diputar 90° searah jarum jam, D dan E tetap menghadap k
   5   B     Persepsi Spasial       proses pembelahan sel berpotensi terhenti karena kedua homolog pada bi
   6   C     Persepsi Spasial       kromatid kanan berpindah 9 µm ke kanan, jaraknya ke kutub Q berkurang 
   7   D     Visualisasi Spasial    gambar pilihan D
   8   D     Visualisasi Spasial    anafase dengan sumbu spindel sejajar arah atas–bawah (sumbu y)
   9   B     Hubungan Spasial       mikrotubulus (2) melekat pada kinetokor kromatid (4) dan menghubungkan
  10   C     Hubungan Spasial       salah, karena sentrosom tidak memisah sehingga kedua kromatid saudara 
  11   A     Transformasi Spasial   Hasil simulasi 1: De dan dE; Hasil simulasi 2: DE dan de
  12   C     Transformasi Spasial   gambar pilihan C
Ringkas: 1B 2C 3D 4B 5B 6C 7D 8D 9B 10C 11A 12C

Catatan penyesuaian dari naskah Word:
  - Pretes no. 11: kunci di naskah tertulis C (Aa dan Bb), tetapi meiosis I memisahkan
    kromosom homolog sehingga A dan a tidak mungkin berada dalam satu sel. Berdasarkan
    gambar (A dan B menghadap kutub atas), jawaban yang benar adalah B
    (simulasi 1: AB dan ab; simulasi 2: Ab dan aB). Kunci di bank soal memakai B.
  - Pretes no. 3: naskah menyebut "penanda biru", sedangkan gambar memakai penanda merah;
    teks soal disesuaikan menjadi "penanda merah".
  - Salah ketik diperbaiki: "Bagaianakah" menjadi "Bagaimanakah" (pretes 11) dan
    "sentrome" menjadi "sentromer" (postes 9, pilihan E).


KUIS (12 SOAL) · sumber: Soal Kuis Kemampuan Visual-Spasial
  No  Kunci  Aspek                  Model 3D
   1   D     Orientasi Spasial      vk1
   2   E     Orientasi Spasial      s1
   3   E     Rotasi Mental          vk3
   4   E     Rotasi Mental          vk4
   5   B     Persepsi Spasial       vk5
   6   D     Persepsi Spasial       vk6
   7   B     Visualisasi Spasial    vk7
   8   B     Visualisasi Spasial    vk8
   9   D     Hubungan Spasial       vk9
  10   D     Hubungan Spasial       s22
  11   E     Transformasi Spasial   vk11
  12   E     Transformasi Spasial   vk12
Ringkas: 1D 2E 3E 4E 5B 6D 7B 8B 9D 10D 11E 12E
Catatan kuis: no. 6 di naskah menyebut "t = 5 menit", padahal gambar dan keterangan posisinya
t = 3 menit; teks soal disesuaikan menjadi t = 3 menit. Indikator soal no. 11 di naskah
(tentang skala pemadatan DNA) tidak sesuai dengan butirnya; diganti dengan indikator kisi-kisi
no. 11 (orientasi bivalen hasil rotasi dan kombinasi gen).

MODEL 3D BAWAAN SOAL (kuis, pretes, postes)
  Setiap soal bawaan memuat model 3D yang dapat diputar (seret, ↻/↺ 90°, ⇆/⇅ 180°, ＋/－,
  Depan/Samping/Atas, Atur ulang) di bawah gambar stimulusnya. Kode model (vp = pretes,
  vk = kuis, vo = postes; s1, s2, s22 = model lama) tampil di kolom "Model 3D" tabel bank soal
  dan dapat dipilih ulang di Edit soal › Model 3D › "Model 3D bawaan E-Module". Tombol
  "▶ Coba simulasi 3D" di tabel bank soal membuka pratinjau soal lengkap dengan model 3D-nya.
  Postes no. 1 memakai model HTML S1postes.html.


PEMBARUAN PENYEDERHANAAN (Desember 2026)
  - Portal Guru › "Coba sebagai siswa": tombol Kuis, Pretes, dan Postes membuka
    kuis atau tes di E-Module langsung, tanpa Portal Siswa. Pretes/postes guru tidak
    memerlukan token atau password tes, tampil sama seperti siswa (layar penuh,
    pengawasan, nilai, dan pembahasan), tetapi hasilnya tidak dikirim dan tidak
    tercatat sebagai nilai siswa. Kembali dengan tombol "← Kembali ke Portal Guru".
  - Pendahuluan kini 4 bagian: A. Identitas, Deskripsi, dan Karakteristik;
    B. Petunjuk Penggunaan E-Module dan Simulasi 3D; C. Capaian, Tujuan, dan
    Indikator Pembelajaran; D. Alur Tujuan Pembelajaran. Isi tidak berubah.
  - Petunjuk Tes diringkas menjadi 6 butir (tata tertib digabung).
  - Penjelasan simulasi dibacakan lewat menu Aksesibilitas (tombol di halaman
    Simulasi 3D dihapus).
  - Portal Guru: tab Ringkasan, Siswa, Aksesibilitas, dan Log Aktivitas
    dikelompokkan menjadi "Hasil Belajar"; tab Kuis, Tebak Fase, Tantangan
    Eksplorasi 3D, dan Pretes & Postes menjadi "Nilai & Jawaban". Sub-menu
    muncul di atas isi tab.
  - Perbaikan: bila guru belum menyiapkan bank soal di perangkat/server, Kuis
    dan Tes memakai soal bawaan (sebelumnya Kuis tidak dapat dimulai dan Tes
    menampilkan 0 soal). Pilihan jawaban berupa gambar/model 3D tanpa teks
    tidak lagi dianggap belum lengkap.
