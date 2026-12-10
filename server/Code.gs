/**
 * VIVABIOLOGY · Server Portal Guru (Google Apps Script)
 * Menyimpan identitas siswa dan seluruh aktivitas E-Module ke Google Sheet.
 * Cara pasang: lihat PANDUAN-PORTAL-GURU.md
 */
const PASSWORD_GURU = 'guru123';          // ganti sesuai keinginan, lalu buat versi deployment baru
const SHEET_NAME = 'Aktivitas Siswa';
const KKM_DEFAULT = 75;

const HEADER = ['Diterima', 'ID', 'Waktu', 'Sesi', 'Nama', 'Kelas', 'Tanggal', 'Jenis', 'Bagian',
  'Detail', 'Jawaban', 'Hasil', 'Nilai', 'Durasi (detik)', 'Info', 'NISN'];
const KEYS = ['diterima', 'id', 'waktu', 'sesi', 'nama', 'kelas', 'tanggal', 'jenis', 'bagian',
  'detail', 'jawaban', 'hasil', 'nilai', 'durasi', 'info', 'nisn'];

function sheet_() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sh = ss.getSheetByName(SHEET_NAME);
  if (!sh) sh = ss.insertSheet(SHEET_NAME);
  if (sh.getLastRow() === 0) {
    sh.appendRow(HEADER); sh.setFrozenRows(1);
    sh.getRange(1, 1, 1, HEADER.length).setFontWeight('bold').setBackground('#dff3ef');
  } else if (sh.getLastColumn() < HEADER.length) {
    sh.getRange(1, 1, 1, HEADER.length).setValues([HEADER]).setFontWeight('bold').setBackground('#dff3ef');
  }
  return sh;
}
function out_(o) { return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON); }
// Apostrof di depan: teks tetap teks (tidak berubah jadi tanggal/rumus, mencegah injeksi rumus).
function txt_(v) { v = v == null ? '' : String(v).slice(0, 5000); return v === '' ? '' : "'" + v; }
function getKKM_() { const v = PropertiesService.getScriptProperties().getProperty('KKM'); return v === null ? KKM_DEFAULT : Number(v); }
// Password guru: bawaan PASSWORD_GURU (guru123); bila diganti dari Portal Guru > Pengaturan, tersimpan di Script Properties.
function pwGuru_() { return PropertiesService.getScriptProperties().getProperty('PW_GURU') || PASSWORD_GURU; }
function auth_(pw) { if (String(pw) !== pwGuru_()) throw new Error('Password salah'); }
function setPw_(baru) {
  baru = String(baru || '').trim();
  if (baru.length < 4) throw new Error('Password guru minimal 4 karakter');
  PropertiesService.getScriptProperties().setProperty('PW_GURU', baru.slice(0, 60));
  return { ok: true };
}

function doGet() { return out_({ ok: true, msg: 'Server Portal Guru VIVABIOLOGY aktif', sheet: SHEET_NAME, kkm: getKKM_() }); }

function doPost(e) {
  let b;
  try { b = JSON.parse(e.postData.contents); } catch (err) { return out_({ ok: false, error: 'Format data tidak valid' }); }
  const lock = LockService.getScriptLock(); lock.waitLock(25000);
  try {
    switch (b.action) {
      case 'submit': return out_(submit_(b.events));
      case 'login': auth_(b.pw); return out_({ ok: true, kkm: getKKM_(), tes: getTes_() });
      case 'cektes': return out_(cekTes_(b.jenis, b.pw, b.token));
      case 'settes': auth_(b.pw); return out_(setTes_(b));
      case 'getbank': return out_(getBank_());
      case 'getkuis': return out_(getKuis_());
      case 'palist': auth_(b.pw); return out_({ ok: true, items: fList_('pa') });
      case 'paupload': auth_(b.pw); return out_(fUpload_('pa', b));
      case 'paget': auth_(b.pw); return out_(fGet_('pa', String(b.id || '')));
      case 'padel': auth_(b.pw); return out_(fDel_('pa', String(b.id || '')));
      case 'getbahan': return out_(getBahan_());
      case 'setbahan': auth_(b.pw); return out_(setBahan_(b.info));
      case 'baupload': auth_(b.pw); return out_(fUpload_('ba', b));
      case 'bafile': return out_(fGet_('ba', String(b.id || '')));
      case 'badel': auth_(b.pw); return out_(fDel_('ba', String(b.id || '')));
      case 'bacopy': auth_(b.pw); return out_(fCopy_('ba', b.ids, b.topik));
      case 'topiklist': auth_(b.pw); return out_({ ok: true, items: topikList_() });
      case 'topikget': auth_(b.pw); return out_(topikGet_(String(b.nama || '')));
      case 'topiksave': auth_(b.pw); return out_(topikSave_(b.topik));
      case 'topikdel': auth_(b.pw); return out_(topikDel_(String(b.nama || '')));
      case 'dbanklist': auth_(b.pw); return out_({ ok: true, items: dbankList_() });
      case 'dbankget': auth_(b.pw); return out_(dbankGet_(String(b.id || '')));
      case 'dbanksave': auth_(b.pw); return out_(dbankSave_(b.bank));
      case 'dbankrename': auth_(b.pw); return out_(dbankRename_(String(b.id || ''), b.nama));
      case 'dbankdel': auth_(b.pw); return out_(dbankDel_(String(b.id || '')));
      case 'dbankmeta': auth_(b.pw); return out_(dbankMeta_(String(b.id || ''), { nama: b.nama, untuk: b.untuk }));
      case 'setkuis': auth_(b.pw); return out_(setKuis_(b));
      case 'getroster': return out_(getRoster_(false));
      case 'roster': auth_(b.pw); return out_(getRoster_(true));
      case 'setroster': auth_(b.pw); return out_(setRoster_(b.siswa));
      case 'setbank': auth_(b.pw); return out_(setBank_(b.bank));
      case 'cektoken': return out_(cekToken_(b.token));
      case 'gettoken': auth_(b.pw); return out_(getToken_());
      case 'shuffletoken': auth_(b.pw); return out_(shuffleToken_());
      case 'list': auth_(b.pw); return out_(list_());
      case 'setkkm': auth_(b.pw); return out_(setKKM_(b.kkm));
      case 'setpw': auth_(b.pw); return out_(setPw_(b.baru));
      case 'reset': auth_(b.pw); return out_(reset_());
      default: return out_({ ok: false, error: 'Aksi tidak dikenal' });
    }
  } catch (err) { return out_({ ok: false, error: String(err && err.message || err) }); }
  finally { lock.releaseLock(); }
}

function submit_(events) {
  if (!Array.isArray(events) || !events.length) return { ok: true, masuk: 0 };
  events = events.slice(0, 300);
  const sh = sheet_(), last = sh.getLastRow();
  const ada = {};
  if (last > 1) sh.getRange(2, 2, last - 1, 1).getValues().forEach(function (r) { ada[String(r[0])] = 1; });
  const now = new Date(), rows = [], ro = rosterMap_();
  events.forEach(function (d) {
    if (!d || !d.id || !d.nama || ada[String(d.id)]) return;
    ada[String(d.id)] = 1;
    const nilai = d.nilai === '' || d.nilai == null ? '' : (isFinite(Number(d.nilai)) ? Number(d.nilai) : txt_(d.nilai));
    rows.push([now, String(d.id).slice(0, 80), txt_(d.waktu), txt_(d.sesi), txt_(d.nama), txt_(d.kelas), txt_(d.tanggal),
      txt_(d.jenis), txt_(d.bagian), txt_(d.detail), txt_(d.jawaban), txt_(d.hasil), nilai,
      d.durasi === '' || d.durasi == null ? '' : Number(d.durasi) || 0, txt_(d.info),
      txt_(d.rid && ro[String(d.rid)] ? ro[String(d.rid)].nisn : (/^\d{5,20}$/.test(String(d.nisn || '')) ? d.nisn : ''))]);
  });
  if (rows.length) sh.getRange(sh.getLastRow() + 1, 1, rows.length, HEADER.length).setValues(rows);
  return { ok: true, masuk: rows.length };
}

function list_() {
  const sh = sheet_(), last = sh.getLastRow();
  if (last < 2) return { ok: true, rows: [], kkm: getKKM_() };
  const tz = Session.getScriptTimeZone();
  const vals = sh.getRange(2, 1, last - 1, HEADER.length).getValues();
  const rows = vals.filter(function (r) { return r[1] !== ''; }).map(function (r) {
    const o = {};
    KEYS.forEach(function (k, i) {
      const v = r[i];
      o[k] = v instanceof Date ? Utilities.formatDate(v, tz, i === 6 ? 'yyyy-MM-dd' : 'yyyy-MM-dd HH:mm:ss') : (typeof v === 'number' ? v : String(v));
    });
    return o;
  });
  return { ok: true, rows: rows, kkm: getKKM_() };
}

function setKKM_(v) {
  v = Math.round(Number(v));
  if (!isFinite(v) || v < 0 || v > 100) throw new Error('KKM harus 0-100');
  PropertiesService.getScriptProperties().setProperty('KKM', String(v));
  return { ok: true, kkm: v };
}

// ---------- Tes (pretes & postes): password, durasi, batas pelanggaran ----------
function getTes_() {
  const p = PropertiesService.getScriptProperties();
  return { pretes: p.getProperty('PW_PRETES') || 'pretes123', postes: p.getProperty('PW_POSTES') || 'postes123',
    durasi: Number(p.getProperty('TES_DURASI') || 75), maxPel: Number(p.getProperty('TES_MAXPEL') || 3),
    jumlah: Number(p.getProperty('TES_JUMLAH') || 0), mode: p.getProperty('TES_MODE') || 'urut', tokenOn: p.getProperty('TOKEN_ON') !== '0' };
}
// Tes dibuka dengan token yang benar; bila token tidak diwajibkan, tes langsung dibuka.
function cekTes_(jenis, pw, token) {
  if (jenis !== 'pretes' && jenis !== 'postes') throw new Error('Jenis tes tidak dikenal');
  const t = getTes_();
  let viaToken = false;
  if (token) { try { cekToken_(token); viaToken = true; } catch (e) { viaToken = false; } }
  // Password tes sudah tidak dipakai: tes dibuka dengan token (bila token diwajibkan guru).
  if (!viaToken && t.tokenOn) throw new Error('Token salah atau sudah kedaluwarsa. Mintalah token terbaru kepada guru.');
  return { ok: true, durasi: t.durasi, maxPel: t.maxPel, kkm: getKKM_(), jumlah: t.jumlah, mode: t.mode, tokenOn: t.tokenOn };
}
function setTes_(b) {
  const p = PropertiesService.getScriptProperties();
  if (b.pretes) p.setProperty('PW_PRETES', String(b.pretes).slice(0, 60));
  if (b.postes) p.setProperty('PW_POSTES', String(b.postes).slice(0, 60));
  const d = Math.round(Number(b.durasi)), m = Math.round(Number(b.maxPel));
  if (isFinite(d) && d >= 5 && d <= 240) p.setProperty('TES_DURASI', String(d));
  if (isFinite(m) && m >= 1 && m <= 10) p.setProperty('TES_MAXPEL', String(m));
  const n = Math.round(Number(b.jumlah));
  if (isFinite(n) && n >= 0 && n <= 200) p.setProperty('TES_JUMLAH', String(n));
  if (b.mode === 'urut' || b.mode === 'acak') p.setProperty('TES_MODE', b.mode);
  if (typeof b.tokenOn === 'boolean') p.setProperty('TOKEN_ON', b.tokenOn ? '1' : '0');
  return { ok: true, tes: getTes_() };
}

// ---------- Bank soal tes (disimpan di tab "Bank Soal", satu soal per baris dalam format JSON) ----------
const BANK_SHEET = 'Bank Soal';
function getBank_() {
  const t = getTes_();
  return Object.assign({ ok: true, bank: bacaBank_(BANK_SHEET) }, { jumlah: t.jumlah, mode: t.mode, tokenOn: t.tokenOn });
}
function bacaBank_(nama) {
  const sh = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(nama);
  if (!sh || sh.getLastRow() < 2) return null;
  // Kolom A berisi awal JSON; soal panjang (mis. bergambar) dilanjutkan di kolom E, F, G, ...
  const w = Math.max(4, sh.getLastColumn());
  const bank = sh.getRange(2, 1, sh.getLastRow() - 1, w).getValues().map(function (r) {
    let j = String(r[0] || ''); for (let c = 4; c < r.length; c++) { if (r[c] === '' || r[c] == null) break; j += String(r[c]); }
    try { return JSON.parse(j); } catch (e) { return null; } }).filter(Boolean);
  return bank.length ? bank : null;
}
function setBank_(bank) { return tulisBank_(BANK_SHEET, bank); }
// ---------- Bank soal KUIS (tab "Bank Kuis"; diatur di Portal Guru > Kelola Kuis) ----------
const KUIS_SHEET = 'Bank Kuis';
function getKuis_() {
  const p = PropertiesService.getScriptProperties();
  return { ok: true, bank: bacaBank_(KUIS_SHEET), jumlah: Number(p.getProperty('KUIS_JUMLAH') || 0), mode: p.getProperty('KUIS_MODE') || 'urut' };
}
function setKuis_(b) {
  const p = PropertiesService.getScriptProperties();
  if (Array.isArray(b.bank)) tulisBank_(KUIS_SHEET, b.bank);
  const n = Math.round(Number(b.jumlah)); if (isFinite(n) && n >= 0 && n <= 200) p.setProperty('KUIS_JUMLAH', String(n));
  if (b.mode === 'urut' || b.mode === 'acak') p.setProperty('KUIS_MODE', b.mode);
  return getKuis_();
}
function tulisBank_(nama, bank) {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sh = ss.getSheetByName(nama); if (!sh) sh = ss.insertSheet(nama);
  sh.clear(); sh.getRange(1, 1, 1, 4).setValues([['Soal (JSON, jangan diedit manual)', 'No', 'Kunci', 'Ringkasan soal']]).setFontWeight('bold');
  if (Array.isArray(bank) && bank.length) {
    if (bank.length > 200) throw new Error('Maksimal 200 soal');
    const CH = 45000; let maxC = 4;
    const rows = bank.map(function (q, i) {
      const j = JSON.stringify(q); if (j.length > 2000000) throw new Error('Soal nomor ' + (i + 1) + ' terlalu besar (gambar terlalu besar)');
      const parts = []; for (let k = 0; k < j.length; k += CH) parts.push(j.slice(k, k + CH));
      const row = [parts[0], i + 1, 'ABCDE'.charAt(Number(q.a) || 0), "'" + String(q.q || '').slice(0, 200)].concat(parts.slice(1));
      maxC = Math.max(maxC, row.length); return row;
    });
    rows.forEach(function (r) { while (r.length < maxC) r.push(''); });
    if (maxC > sh.getMaxColumns()) sh.insertColumnsAfter(sh.getMaxColumns(), maxC - sh.getMaxColumns());
    sh.getRange(2, 1, rows.length, maxC).setValues(rows);
  }
  return { ok: true, jumlahBank: Array.isArray(bank) ? bank.length : 0 };
}

// ---------- Daftar siswa (diisi guru; siswa cukup memilih namanya) ----------
const ROSTER_SHEET = 'Daftar Siswa';
function rosterRows_() {
  const sh = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(ROSTER_SHEET);
  if (!sh || sh.getLastRow() < 2) return [];
  return sh.getRange(2, 1, sh.getLastRow() - 1, 4).getValues().filter(function (r) { return r[0] !== '' && r[1] !== ''; })
    .map(function (r) { return { id: String(r[0]), nama: String(r[1]), kelas: String(r[2]), nisn: String(r[3]) }; });
}
function rosterMap_() { const m = {}; rosterRows_().forEach(function (r) { m[r.id] = r; }); return m; }
// Untuk siswa (tanpa password): NISN disamarkan, hanya 4 angka terakhir yang tampil.
function getRoster_(full) {
  return { ok: true, siswa: rosterRows_().map(function (r) {
    return { id: r.id, nama: r.nama, kelas: r.kelas, nisn: full ? r.nisn : (r.nisn ? '******' + r.nisn.slice(-4) : '') }; }) };
}
function setRoster_(list) {
  if (!Array.isArray(list)) throw new Error('Data siswa tidak valid');
  if (list.length > 2000) throw new Error('Maksimal 2000 siswa');
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sh = ss.getSheetByName(ROSTER_SHEET); if (!sh) sh = ss.insertSheet(ROSTER_SHEET);
  sh.clear(); sh.getRange(1, 1, 1, 4).setValues([['ID', 'Nama', 'Kelas', 'NISN']]).setFontWeight('bold').setBackground('#dff3ef'); sh.setFrozenRows(1);
  const rows = list.filter(function (r) { return r && r.nama && r.kelas; }).map(function (r) {
    return [String(r.id || Utilities.getUuid()).slice(0, 40), txt_(String(r.nama).slice(0, 80)), txt_(String(r.kelas).slice(0, 30)), txt_(String(r.nisn || '').replace(/\D/g, '').slice(0, 20))]; });
  if (rows.length) sh.getRange(2, 1, rows.length, 4).setValues(rows);
  return { ok: true, jumlah: rows.length };
}

// ---------- Token tes: 5 huruf kapital, berganti setiap 5 menit ----------
const TOKEN_MS = 300000; // token berganti setiap 5 menit
function tokenSecret_() {
  const p = PropertiesService.getScriptProperties(); let s = p.getProperty('TOKEN_SECRET');
  if (!s) { s = Utilities.getUuid(); p.setProperty('TOKEN_SECRET', s); }
  return s;
}
function tokenFor_(secret, w) {
  let h = 2166136261; const s = secret + ':' + w;
  for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619) >>> 0; }
  let t = '';
  for (let k = 0; k < 5; k++) { h ^= h << 13; h >>>= 0; h ^= h >>> 17; h ^= h << 5; h >>>= 0; t += String.fromCharCode(65 + h % 26); }
  return t;
}
function getToken_() {
  const now = Date.now(), w = Math.floor(now / TOKEN_MS);
  return { ok: true, token: tokenFor_(tokenSecret_(), w), sisa: (w + 1) * TOKEN_MS - now, periode: TOKEN_MS, tokenOn: getTes_().tokenOn };
}
function shuffleToken_() {
  PropertiesService.getScriptProperties().setProperty('TOKEN_SECRET', Utilities.getUuid());
  return getToken_();
}
function cekToken_(token) {
  const t = String(token || '').trim().toUpperCase(), sec = tokenSecret_(), w = Math.floor(Date.now() / TOKEN_MS);
  if (t.length === 5 && (t === tokenFor_(sec, w) || t === tokenFor_(sec, w - 1))) return { ok: true };
  throw new Error('Token salah atau sudah kedaluwarsa. Mintalah token terbaru kepada guru.');
}

// Reset: data disalin dulu ke tab "Arsip …", lalu tab utama dikosongkan.
function reset_() {
  const ss = SpreadsheetApp.getActiveSpreadsheet(), sh = sheet_(), last = sh.getLastRow();
  let arsip = '';
  if (last > 1) {
    arsip = 'Arsip ' + Utilities.formatDate(new Date(), Session.getScriptTimeZone(), 'yyyy-MM-dd HH.mm.ss');
    sh.copyTo(ss).setName(arsip);
    sh.deleteRows(2, last - 1);
  }
  return { ok: true, arsip: arsip };
}

// ---------- Berkas guru di Google Drive: Modul Ajar (pa, khusus guru) & Bahan Ajar (ba, dibaca siswa) ----------
// Catatan: fitur ini meminta izin Google Drive saat deployment baru diterapkan.
const FKIND = { pa: { sheet: 'Modul Ajar', old: 'Perangkat Ajar', folder: 'VIVABIOLOGY Modul Ajar', prop: 'PA_FOLDER' }, ba: { sheet: 'Bahan Ajar', folder: 'VIVABIOLOGY Bahan Ajar', prop: 'BA_FOLDER' } };
const FCOLS = ['ID', 'Judul', 'Jenis', 'Keterangan', 'Nama berkas', 'Tipe', 'Ukuran (byte)', 'Diunggah', 'Oleh', 'ID Drive', 'Halaman', 'Tautan', 'Topik'];
function fFolder_(k) {
  const c = FKIND[k], p = PropertiesService.getScriptProperties(), id = p.getProperty(c.prop);
  if (id) { try { return DriveApp.getFolderById(id); } catch (e) {} }
  const f = DriveApp.createFolder(c.folder); p.setProperty(c.prop, f.getId()); return f;
}
function fSheet_(k) {
  const ss = SpreadsheetApp.getActiveSpreadsheet(); let sh = ss.getSheetByName(FKIND[k].sheet);
  // tab lama "Perangkat Ajar" otomatis diganti namanya menjadi "Modul Ajar" (datanya tetap)
  if (!sh && FKIND[k].old) { const o = ss.getSheetByName(FKIND[k].old); if (o) { o.setName(FKIND[k].sheet); sh = o; } }
  if (!sh) { sh = ss.insertSheet(FKIND[k].sheet); sh.appendRow(FCOLS); sh.setFrozenRows(1); sh.getRange(1, 1, 1, FCOLS.length).setFontWeight('bold'); }
  return sh;
}
function fList_(k) {
  const sh = fSheet_(k), n = sh.getLastRow(); if (n < 2) return [];
  if (sh.getLastColumn() < FCOLS.length) sh.getRange(1, 1, 1, FCOLS.length).setValues([FCOLS]).setFontWeight('bold');
  return sh.getRange(2, 1, n - 1, FCOLS.length).getValues().filter(function (r) { return r[0]; }).map(function (r) {
    const o = { id: String(r[0]), judul: String(r[1]), jenis: String(r[2]), ket: String(r[3]), nama: String(r[4]), tipe: String(r[5]), ukuran: Number(r[6]) || 0, waktu: r[7] instanceof Date ? r[7].toISOString() : String(r[7]), oleh: String(r[8]) };
    if (k === 'ba') { o.hal = String(r[10] || 'materi'); if (r[11]) o.url = String(r[11]); }
    o.topik = String(r[12] || 'Pembelahan Sel');
    return o; });
}
function fUpload_(k, b) {
  const m = b.meta || {}, data = String(b.data || ''), url = k === 'ba' ? String(m.url || '').slice(0, 600) : '';
  if (!data && !url) throw new Error('Berkas kosong');
  if (url && !/^https?:\/\//i.test(url)) throw new Error('Tautan harus diawali http:// atau https://');
  const id = k + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
  let fid = '', size = 0;
  if (data) {
    const bytes = Utilities.base64Decode(data); if (bytes.length > 25 * 1024 * 1024) throw new Error('Berkas terlalu besar (maksimal 25 MB)');
    fid = fFolder_(k).createFile(Utilities.newBlob(bytes, String(m.tipe || 'application/octet-stream'), String(m.nama || 'berkas'))).getId(); size = bytes.length;
  }
  const meta = { id: id, judul: String(m.judul || m.nama || 'Berkas').slice(0, 150), jenis: String(m.jenis || 'Lainnya').slice(0, 60), ket: String(m.ket || '').slice(0, 300), nama: String(m.nama || '').slice(0, 150), tipe: String(m.tipe || ''), ukuran: size, waktu: new Date().toISOString(), oleh: String(m.oleh || '').slice(0, 80) };
  if (k === 'ba') { meta.hal = String(m.hal || 'materi').slice(0, 20); if (url) meta.url = url; }
  meta.topik = String(m.topik || 'Pembelahan Sel').slice(0, 150);
  fSheet_(k).appendRow([meta.id, txt_(meta.judul), txt_(meta.jenis), txt_(meta.ket), txt_(meta.nama), meta.tipe, meta.ukuran, new Date(), txt_(meta.oleh), fid, meta.hal || '', url, txt_(meta.topik)]);
  return { ok: true, item: meta };
}
function fRow_(k, id) {
  const sh = fSheet_(k), n = sh.getLastRow(); if (n < 2) throw new Error('Berkas tidak ditemukan');
  const i = sh.getRange(2, 1, n - 1, 1).getValues().map(function (r) { return String(r[0]); }).indexOf(id);
  if (i < 0) throw new Error('Berkas tidak ditemukan'); return { sh: sh, row: i + 2 };
}
function fGet_(k, id) {
  const r = fRow_(k, id), fid = String(r.sh.getRange(r.row, 10).getValue()), item = fList_(k).filter(function (x) { return x.id === id; })[0];
  if (!fid) return { ok: true, item: item, data: '' };
  return { ok: true, item: item, data: Utilities.base64Encode(DriveApp.getFileById(fid).getBlob().getBytes()) };
}
function fDel_(k, id) {
  const r = fRow_(k, id), fid = String(r.sh.getRange(r.row, 10).getValue());
  if (fid) { try { DriveApp.getFileById(fid).setTrashed(true); } catch (e) {} }
  r.sh.deleteRow(r.row); return { ok: true };
}
// Informasi Bahan Ajar (identitas, CP, TP, ATP) disimpan di tab "Bahan Ajar Info" sel A2 (JSON)
function getBahan_() {
  const sh = SpreadsheetApp.getActiveSpreadsheet().getSheetByName('Bahan Ajar Info'); let info = null;
  if (sh && sh.getLastRow() >= 2) { try { info = JSON.parse(String(sh.getRange(2, 1).getValue())); } catch (e) {} }
  return { ok: true, info: info, items: fList_('ba') };
}
function setBahan_(info) {
  if (!info || typeof info !== 'object') throw new Error('Informasi bahan ajar tidak valid');
  const o = {}; ['topik', 'penyusun', 'kurikulum', 'mapel', 'fase', 'kelas', 'materi', 'alokasi'].forEach(function (k) { o[k] = String(info[k] || '').slice(0, 150); });
  ['cp', 'tp', 'atp', 'iktp'].forEach(function (k) { o[k] = String(info[k] || '').slice(0, 12000); }); o.bawaan = info.bawaan !== false; o.waktu = new Date().toISOString();
  if (!o.topik) o.topik = o.materi || 'Pembelahan Sel';
  const ss = SpreadsheetApp.getActiveSpreadsheet(); let sh = ss.getSheetByName('Bahan Ajar Info'); if (!sh) sh = ss.insertSheet('Bahan Ajar Info');
  sh.clear(); sh.getRange(1, 1, 1, 2).setValues([['Informasi Bahan Ajar (JSON, jangan diedit manual)', 'Disimpan']]).setFontWeight('bold');
  sh.getRange(2, 1, 1, 2).setValues([[JSON.stringify(o), new Date()]]); return { ok: true, info: o };
}

// Salin materi Bahan Ajar ke topik lain (dipakai "Simpan Sebagai Topik Pembelajaran")
function fCopy_(k, ids, topik) {
  const out = [], list = fList_(k), sh = fSheet_(k);
  (Array.isArray(ids) ? ids : []).forEach(function (id) {
    const it = list.filter(function (x) { return x.id === id; })[0]; if (!it) return;
    const r = fRow_(k, id), fid = String(r.sh.getRange(r.row, 10).getValue());
    const nid = k + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
    let nfid = ''; if (fid) { try { nfid = DriveApp.getFileById(fid).makeCopy(fFolder_(k)).getId(); } catch (e) { return; } }
    const c = JSON.parse(JSON.stringify(it)); c.id = nid; c.topik = String(topik || '').slice(0, 150); c.waktu = new Date().toISOString();
    sh.appendRow([c.id, txt_(c.judul), txt_(c.jenis), txt_(c.ket), txt_(c.nama), c.tipe, c.ukuran, new Date(), txt_(c.oleh), nfid, c.hal || '', c.url || '', txt_(c.topik)]); out.push(c);
  });
  return { ok: true, items: out };
}
// ---------- Database Topik Pembelajaran (tab "Topik Pembelajaran"): satu baris per topik ----------
// Kolom A = nama topik, B = disimpan, C = ringkasan, D dst. = isi lengkap (JSON) dipotong per 45.000 karakter.
const TOPIK_SHEET = 'Topik Pembelajaran';
function topikSheet_() {
  const ss = SpreadsheetApp.getActiveSpreadsheet(); let sh = ss.getSheetByName(TOPIK_SHEET);
  if (!sh) { sh = ss.insertSheet(TOPIK_SHEET); sh.getRange(1, 1, 1, 4).setValues([['Nama topik', 'Disimpan', 'Ringkasan', 'Isi (JSON, jangan diedit manual)']]).setFontWeight('bold'); sh.setFrozenRows(1); }
  return sh;
}
function topikRows_() { const sh = topikSheet_(), n = sh.getLastRow(); if (n < 2) return { sh: sh, names: [] }; return { sh: sh, names: sh.getRange(2, 1, n - 1, 1).getValues().map(function (r) { return String(r[0]).replace(/^'/, ''); }) }; }
function topikList_() {
  const sh = topikSheet_(), n = sh.getLastRow(); if (n < 2) return [];
  return sh.getRange(2, 1, n - 1, 3).getValues().filter(function (r) { return r[0]; }).map(function (r) {
    let rk = {}; try { rk = JSON.parse(String(r[2])); } catch (e) {}
    return { nama: String(r[0]).replace(/^'/, ''), waktu: r[1] instanceof Date ? r[1].toISOString() : String(r[1]), ringkas: rk }; });
}
function topikGet_(nama) {
  const t = topikRows_(), i = t.names.indexOf(nama); if (i < 0) throw new Error('Topik pembelajaran tidak ditemukan');
  const lc = t.sh.getLastColumn(), row = t.sh.getRange(i + 2, 4, 1, Math.max(1, lc - 3)).getValues()[0];
  return { ok: true, topik: JSON.parse(row.map(String).join('')) };
}
function topikSave_(tp) {
  if (!tp || !String(tp.nama || '').trim()) throw new Error('Nama topik pembelajaran wajib diisi');
  tp.nama = String(tp.nama).trim().slice(0, 150); tp.waktu = new Date().toISOString();
  const j = JSON.stringify(tp); if (j.length > 8000000) throw new Error('Isi topik terlalu besar (kurangi gambar pada soal)');
  const parts = []; for (let k = 0; k < j.length; k += 45000) parts.push(j.slice(k, k + 45000));
  const t = topikRows_(); let r = t.names.indexOf(tp.nama);
  if (r < 0) { r = t.names.length; }
  const row = r + 2, need = 3 + parts.length, mc = t.sh.getMaxColumns();
  if (need > mc) t.sh.insertColumnsAfter(mc, need - mc);
  t.sh.getRange(row, 1, 1, t.sh.getMaxColumns()).clearContent();
  t.sh.getRange(row, 1, 1, 3 + parts.length).setValues([["'" + tp.nama, new Date(), JSON.stringify(tp.ringkas || {})].concat(parts)]);
  return { ok: true, nama: tp.nama };
}
function topikDel_(nama) { const t = topikRows_(), i = t.names.indexOf(nama); if (i >= 0) t.sh.deleteRow(i + 2); return { ok: true }; }
// ---------- Database Bank Soal Tes (tab "Database Bank Soal"): satu baris per bank soal ----------
// A = ID, B = nama, C = topik, D = jumlah soal, E = disimpan, F = ringkasan (JSON), G dst. = soal (JSON) dipotong per 45.000 karakter.
const DBANK_SHEET = 'Database Bank Soal';
function dbankSheet_() {
  const ss = SpreadsheetApp.getActiveSpreadsheet(); let sh = ss.getSheetByName(DBANK_SHEET);
  if (!sh) { sh = ss.insertSheet(DBANK_SHEET); sh.getRange(1, 1, 1, 7).setValues([['ID', 'Nama bank soal', 'Topik pembelajaran', 'Jumlah soal', 'Disimpan', 'Ringkasan', 'Soal (JSON, jangan diedit manual)']]).setFontWeight('bold'); sh.setFrozenRows(1); }
  return sh;
}
function dbankIds_(sh) { const n = sh.getLastRow(); return n < 2 ? [] : sh.getRange(2, 1, n - 1, 1).getValues().map(function (r) { return String(r[0]).replace(/^'/, ''); }); }
function dbankRow_(r) {
  let rk = {}; try { rk = JSON.parse(String(r[5])); } catch (e) {}
  return { id: String(r[0]).replace(/^'/, ''), nama: String(r[1]).replace(/^'/, ''), topik: String(r[2]).replace(/^'/, ''), jumlah: Number(r[3]) || 0,
    jumlahUji: Number(rk.jumlahUji) || 0, mode: rk.mode === 'acak' ? 'acak' : 'urut', sig: String(rk.sig || ''), jenis: rk.jenis === 'kuis' ? 'kuis' : 'tes', untuk: rk.untuk === 'pretes' || rk.untuk === 'postes' ? rk.untuk : '', waktu: r[4] instanceof Date ? r[4].toISOString() : String(r[4]) };
}
function dbankList_() { const sh = dbankSheet_(), n = sh.getLastRow(); if (n < 2) return []; return sh.getRange(2, 1, n - 1, 6).getValues().filter(function (r) { return r[0]; }).map(dbankRow_); }
function dbankGet_(id) {
  const sh = dbankSheet_(), i = dbankIds_(sh).indexOf(id); if (i < 0) throw new Error('Bank soal tidak ditemukan di database');
  const lc = sh.getLastColumn(), r = sh.getRange(i + 2, 1, 1, Math.max(7, lc)).getValues()[0], o = dbankRow_(r);
  o.soal = JSON.parse(r.slice(6).map(String).join('') || '[]'); return { ok: true, bank: o };
}
function dbankSave_(bk) {
  if (!bk || !String(bk.nama || '').trim()) throw new Error('Nama bank soal wajib diisi');
  if (!Array.isArray(bk.soal) || !bk.soal.length) throw new Error('Bank soal masih kosong');
  if (bk.soal.length > 500) throw new Error('Maksimal 500 soal per bank');
  const id = String(bk.id || '').slice(0, 60) || ('db' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6));
  const j = JSON.stringify(bk.soal); if (j.length > 8000000) throw new Error('Bank soal terlalu besar (kurangi gambar pada soal)');
  const parts = []; for (let k = 0; k < j.length; k += 45000) parts.push(j.slice(k, k + 45000));
  const rk = { jumlahUji: Math.max(0, Math.min(500, Math.round(+bk.jumlahUji) || 0)), mode: bk.mode === 'acak' ? 'acak' : 'urut', sig: String(bk.sig || '').slice(0, 40), jenis: bk.jenis === 'kuis' ? 'kuis' : 'tes', untuk: bk.untuk === 'pretes' || bk.untuk === 'postes' ? bk.untuk : '' };
  const sh = dbankSheet_(), ids = dbankIds_(sh); let r = ids.indexOf(id); if (r < 0) r = ids.length;
  const row = r + 2, need = 6 + parts.length, mc = sh.getMaxColumns(); if (need > mc) sh.insertColumnsAfter(mc, need - mc);
  const nama = String(bk.nama).trim().slice(0, 150), topik = String(bk.topik || '').slice(0, 150), now = new Date();
  sh.getRange(row, 1, 1, sh.getMaxColumns()).clearContent();
  sh.getRange(row, 1, 1, need).setValues([["'" + id, "'" + nama, "'" + topik, bk.soal.length, now, JSON.stringify(rk)].concat(parts)]);
  return { ok: true, item: { id: id, nama: nama, topik: topik, jenis: rk.jenis, untuk: rk.untuk, jumlah: bk.soal.length, jumlahUji: rk.jumlahUji, mode: rk.mode, sig: rk.sig, waktu: now.toISOString() } };
}
function dbankRename_(id, nama) {
  nama = String(nama || '').trim().slice(0, 150); if (!nama) throw new Error('Nama bank soal wajib diisi');
  const sh = dbankSheet_(), i = dbankIds_(sh).indexOf(id); if (i < 0) throw new Error('Bank soal tidak ditemukan di database');
  sh.getRange(i + 2, 2).setValue("'" + nama); return { ok: true, item: dbankRow_(sh.getRange(i + 2, 1, 1, 6).getValues()[0]) };
}
function dbankMeta_(id, o) {
  const sh = dbankSheet_(), i = dbankIds_(sh).indexOf(id); if (i < 0) throw new Error('Bank soal tidak ditemukan di database');
  if (o.nama != null) { const n = String(o.nama || '').trim().slice(0, 150); if (!n) throw new Error('Nama bank soal wajib diisi'); sh.getRange(i + 2, 2).setValue("'" + n); }
  if (o.untuk != null) { let rk = {}; try { rk = JSON.parse(String(sh.getRange(i + 2, 6).getValue())); } catch (e) {} rk.untuk = o.untuk === 'pretes' || o.untuk === 'postes' ? o.untuk : ''; sh.getRange(i + 2, 6).setValue(JSON.stringify(rk)); }
  return { ok: true, item: dbankRow_(sh.getRange(i + 2, 1, 1, 6).getValues()[0]) };
}
function dbankDel_(id) { const sh = dbankSheet_(), i = dbankIds_(sh).indexOf(id); if (i >= 0) sh.deleteRow(i + 2); return { ok: true }; }
