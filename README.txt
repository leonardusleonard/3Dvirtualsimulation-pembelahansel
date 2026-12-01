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
  Bagian 8. Token tes (5 huruf, berganti setiap 2 menit)
  Bagian 9. Alur siswa: masuk, belajar, kuis, pretes/postes
  Bagian 10. Memantau hasil, Export Excel, Cetak/PDF, Reset
  Bagian 11. Jadwal pemakaian di kelas (ringkas)
  Bagian 12. Pemecahan masalah
  Bagian 13. Mode Jaringan Lokal (Node.js): tes di daerah tanpa internet
  Lampiran A. Kunci jawaban 30 soal bawaan


BAGIAN 1. ISI FOLDER
--------------------
  index.html                 E-Module (1. Beranda s.d. 8. Tes)
  guru.html                  Portal Guru
  sim-kromosom.html          Simulasi 3D struktur kromosom
  sim-mitosis.html           Simulasi 3D mitosis
  sim-meiosis.html           Simulasi 3D meiosis
  tes-soal.js                Bank 30 soal bawaan pretes/postes berbasis model 3D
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
     "🔒 Portal Guru" di kanan atas E-Module (urutannya: "👤 Portal Siswa",
     "🔒 Portal Guru", "♿ Aksesibilitas").
  5. Setiap kali memperbarui file, naikkan nomor versi di sw.js
     (misalnya dari '...-v2-33' menjadi '...-v2-34') agar perangkat siswa mengambil
     versi terbaru.


BAGIAN 3. MEMASANG SERVER GOOGLE SHEET (DISARANKAN)
---------------------------------------------------
Tanpa server, data hanya tersimpan di perangkat masing-masing. Dengan server, data
semua siswa terkumpul di satu Google Sheet dan dapat dilihat dari Portal Guru di
perangkat mana pun.

  1. Buka sheets.new untuk membuat Google Spreadsheet baru.
  2. Pilih Ekstensi > Apps Script. Hapus isi editor, lalu tempel seluruh isi file
     server/Code.gs.
  3. Ubah baris paling atas: const PASSWORD_GURU = 'guru123';  menjadi password
     pilihan Anda. Simpan.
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
  1. Buka E-Module, lalu tekan "🔒 Portal Guru" di kanan atas Beranda (atau buka
     guru.html).
  2. Jendela "Portal Guru" muncul. Isi NAMA GURU (wajib, misalnya
     "Leonardus, S.Pd.") dan PASSWORD GURU, lalu tekan "Masuk Portal Guru".
     Portal Guru langsung terbuka tanpa perlu mengetik ulang. Nama guru tampil
     di samping judul Portal Guru dan otomatis terisi saat masuk berikutnya
     di perangkat yang sama. Password:
       - Dengan server  : password dari Code.gs (awalnya guru123).
       - Tanpa server   : password lokal, awalnya guru123. Ubah lewat
                          ⚙ Pengaturan > Password lokal.
     Tekan ikon mata di ujung kolom password untuk melihat/menyembunyikan
     password yang diketik (juga tersedia pada password pretes/postes di
     Kelola Tes dan password baru di Pengaturan).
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
     Tekan "«" di menu atau "☰ Sembunyikan menu" untuk menyembunyikan menu agar
     layar utama lebih luas; tekan "☰ Menu" untuk memunculkannya lagi. Pilihan ini
     diingat di perangkat itu. Di HP, menu muncul sebagai panel pop-up dan tertutup
     otomatis setelah guru memilih fitur (atau tekan area gelap / Esc).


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

  Keamanan data: kepada siswa, NISN hanya ditampilkan 4 angka terakhir
  (contoh ******4568). NISN lengkap hanya terlihat di Portal Guru dan Google Sheet.
  Tanpa server, daftar siswa hanya tersimpan di perangkat tempat guru mengisinya.


BAGIAN 6. MENGATUR TES: PASSWORD, DURASI, JUMLAH SOAL
-----------------------------------------------------
Password awal:  Pretes = pretes123   Postes = postes123

  1. Portal Guru > tab "Kelola Tes" > kotak "⚙ Pengaturan tes".
  2. Isi password pretes, password postes, durasi tes (menit, awalnya 75), batas
     pelanggaran (awalnya 3), dan jumlah soal yang diujikan.
  3. Cara memilih soal:
       - "Soal nomor 1 s.d. jumlah di atas" (disarankan untuk pretes–postes dan
         N-gain, karena semua siswa mendapat soal yang sama), atau
       - "Acak dari bank untuk setiap siswa".
     Urutan soal dan pilihan jawaban tetap diacak untuk setiap siswa.
  4. Tekan "Simpan pengaturan tes".
  5. Password hanya diperlukan bila siswa memulai tes TANPA token. Siswa yang sudah
     memasukkan token yang benar langsung bisa memulai pretes/postes tanpa
     password. Bila tidak memakai token, beritahukan password pretes saat pretes
     dan password postes saat postes, lalu ganti password setelah setiap sesi.

  Dengan server, pengaturan berlaku untuk semua perangkat siswa (siswa harus online
  saat menekan Mulai). Tanpa server, simpan pengaturan di setiap komputer
  laboratorium; perangkat yang belum diatur memakai password awal.


BAGIAN 7. MENGELOLA BANK SOAL (TAMBAH, EDIT, HAPUS, UNGGAH PDF/WORD)
--------------------------------------------------------------------
Portal Guru > tab "Kelola Tes" > kotak "📚 Bank soal".

  A. Menambah soal secara langsung
     1. Tekan "＋ Tambah soal".
     2. Isi teks soal, pilihan A–E, pilih kunci (tombol bulat di kiri pilihan),
        pembahasan, dan subtopik.
     3. Pilih model 3D (ada 50 model) dan sudut pandang awal.
     4. Centang keterangan arah yang diperlukan (tegak, mendatar, tegak lurus,
        sumbu X/Y/Z) dan isi keterangan istilah (satu per baris, format
        "Istilah: penjelasan").
     5. Perhatikan peringatan panjang pilihan: usahakan semua pilihan sama panjang.
     5a. Gambar referensi (opsional): tekan "Pilih gambar…" (JPG/PNG/WebP), lalu
        isi "Keterangan gambar" agar dapat dibacakan pembaca layar untuk siswa
        tunanetra. Gambar otomatis diperkecil (umumnya 40–120 KB) dan tampil di
        bawah teks soal pada pretes/postes. "Hapus gambar" untuk membuangnya.
     6. Tekan "Simpan ke daftar".
  B. Mengedit, menghapus, mengubah urutan: tombol ✏, 🗑, ↑, ↓ pada setiap soal.
  C. Mengunggah soal dari Word (.docx) atau PDF
     1. Tekan "⬇ Unduh templat Word" untuk melihat format penulisan.
     2. Tulis soal mengikuti format berikut:
          1. Teks soal ...
          A. pilihan ...
          B. pilihan ...
          C. pilihan ...
          D. pilihan ...
          E. pilihan ...
          Kunci: B
          Pembahasan: ...            (opsional)
          Subtopik: ...              (opsional)
          Model 3D: s17              (opsional; kode model, atau "tanpa")
          Istilah: Kinetokor = ...   (opsional, boleh beberapa baris)
          Arah: tegak, mendatar      (opsional: tegak, mendatar, tegak lurus, sumbu XYZ)
        Penomoran otomatis Word (daftar bernomor) juga dapat dibaca.
     3. Tekan "⬆ Unggah soal (PDF/Word)" dan pilih berkas.
     4. Periksa pratinjau, lalu pilih "Tambahkan ke bank soal" atau
        "Ganti seluruh bank soal".
     5. Lengkapi soal bertanda "Belum lengkap" lewat ✏.
  D. Menekan "↺ Kembalikan soal bawaan" mengembalikan bank ke 30 soal bawaan.
  D2. Menekan "⬇ Unduh bank soal (Word)" mengunduh seluruh bank soal yang ada di
     daftar (termasuk gambar, kunci, pembahasan, dan rekap kunci) sebagai .docx.
     Formatnya sama dengan templat, sehingga bisa diedit di Word lalu diunggah
     kembali (gambar perlu ditambahkan ulang lewat ✏ setelah diunggah).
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


BAGIAN 8. TOKEN TES (5 HURUF, BERGANTI SETIAP 2 MENIT)
------------------------------------------------------
  1. Portal Guru > tab "Kelola Tes" > kotak "🔑 Token tes". Token aktif dan sisa
     waktunya tampil di sana.
  2. Centang "Wajibkan token ..." agar token diperlukan untuk memulai tes dan untuk
     masuk kembali setelah keluar atau melanggar.
  3. Tampilkan layar token (misalnya lewat proyektor) atau bacakan tokennya.
     Token berganti otomatis setiap 2 menit; token sebelumnya masih diterima hingga
     2 menit berikutnya.
  4. Tekan "🔀 Acak token" untuk langsung membuat token baru dan membatalkan token
     lama (misalnya bila token telanjur tersebar). Tombol "📋 Salin" menyalin token.

  Siswa yang sudah memasukkan token yang benar TIDAK perlu memasukkan password
  pretes/postes (token berlaku 5 menit untuk memulai tes).
  Catatan: fitur ini memerlukan Code.gs terbaru (tempel ulang dan buat Versi baru).
  Tanpa server, token hanya berlaku di perangkat tempat guru membuka Portal Guru.
  Dengan server, siswa harus online saat memasukkan token.


BAGIAN 9. ALUR SISWA
--------------------
  A. Masuk E-Module
     1. Buka alamat E-Module. Yang tampil pertama hanya sampul (Beranda).
        Tekan "👤 Portal Siswa" di kanan atas; jendela "Identitas Siswa"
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
        ada tiga tombol berurutan: "👤 Portal Siswa"
        (membuka identitas siswa untuk dilihat atau diganti), "🔒 Portal Guru",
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
  C. Kuis (7. Kuis): tekan "Mulai Kuis", kerjakan 10 soal bermodel 3D, tekan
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
        mengetik alamat tersebut. Siswa masuk lewat "👤 Portal Siswa" seperti biasa.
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
     - Password guru di mode ini diganti lewat Portal Guru > ⚙ Pengaturan > Password guru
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


LAMPIRAN A. KUNCI JAWABAN PRETES DAN POSTES (30 SOAL)
----------------------------------------------------
Pretes dan postes memakai soal yang sama. Setiap soal memuat model 3D yang dapat diputar,
diperbesar, dan diperkecil. Huruf di bawah adalah kunci menurut urutan pilihan pada bank soal
(tes-soal.js). Saat tes berlangsung, urutan soal dan pilihan diacak untuk setiap siswa, tetapi
penilaian dan Portal Guru selalu memakai kunci ini.

  No  Kunci  Subtopik               Jawaban benar
   1   C     Orientasi ruang 3D     K3 saja, kamera yang segaris sumbu spindel
   2   B     Orientasi ruang 3D     dua kelompok kromatid di kiri dan kanan, spindel memanjang di tengah
   3   B     Orientasi ruang 3D     kurang tepat, sebab sel P dapat berupa metafase yang dilihat dari arah kutub
   4   A     Meiosis                tiap homolog tetap menghadap kutub semula; hanya letak tampaknya berubah
   5   E     Mitosis & sitokinesis  benar untuk sel hewan, salah untuk sel tumbuhan yang lempengnya melebar
   6   D     Orientasi ruang 3D     lengan panjang ke kiri; segmen biru di ujung kromatid yang di atas
   7   E     Orientasi ruang 3D     P di bawah; kromosom bertanda di kiri
   8   A     Orientasi ruang 3D     kedua kutub bertumpuk segaris pandang; kromosom tampak melingkar (roset)
   9   A     Meiosis                biru di kiri, merah di kanan; lengan panjang di atas; tukar tetap di dalam
  10   C     Orientasi ruang 3D     siswa B benar; Gambar 2 setara Gambar 1 yang dibalik dalam 3D
  11   A     Mitosis & sitokinesis  prometafase; selubung inti (1) terurai, kinetokor mulai ditangkap
  12   B     Mitosis & sitokinesis  garis miring 45° berlawanan arah sumbu, tepat di tengah P–Q
  13   E     Meiosis                X metafase mitosis dan Y metafase I, dilihat dari letak sentromernya
  14   C     Kesalahan pembelahan   salah; satu sel anak 2n + 1 (5) dan sel lainnya 2n − 1 (3)
  15   A     Spindel & kinetokor    I saja, sebab kedua kinetokor terhubung ke kutub berlawanan
  16   E     Mitosis & sitokinesis  V, J, I
  17   D     Mitosis & sitokinesis  tiap sel: panjang merah, panjang biru, pendek merah, pendek biru
  18   B     Meiosis                merah utuh, biru utuh, merah berujung biru, biru berujung merah
  19   E     Meiosis                dua sel tak identik; hanya satu sel mendapat kromatid bersegmen biru
  20   D     Mitosis & sitokinesis  model salah; yang tampak adalah ciri anafase I, bukan anafase mitosis
  21   B     Spindel & kinetokor    X astral, Y kinetokor, Z polar
  22   E     Spindel & kinetokor    terbentuk spindel monopolar; kromosom radial dan kromatid gagal berpisah
  23   A     Spindel & kinetokor    d1 bertambah karena kutub menjauh, d2 berkurang karena kromatid mendekati kutub
  24   D     Spindel & kinetokor    salah; spindel anastral tetap terbentuk dan memisahkan kromatid
  25   C     Spindel & kinetokor    R bergeser ke arah Q karena tarikan ke Q tidak lagi diimbangi
  26   D     Mitosis & sitokinesis  II – V – I – IV – III
  27   D     Mitosis & sitokinesis  metafase: sentromer di ekuator; anafase: sentromer memimpin ke kutub
  28   B     Meiosis                AB dan ab; setelah dibalik menjadi Ab dan aB
  29   C     Orientasi ruang 3D     salah; agar berhadapan dengan P, Q harus berada pada sisi 6
  30   C     Meiosis                panel 3 salah; yang seharusnya berpisah adalah homolog

Ringkas: 1C 2B 3B 4A 5E 6D 7E 8A 9A 10C 11A 12B 13E 14C 15A 16E 17D 18B 19E 20D
         21B 22E 23A 24D 25C 26D 27D 28B 29C 30C
