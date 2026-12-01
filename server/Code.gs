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
function auth_(pw) { if (String(pw) !== PASSWORD_GURU) throw new Error('Password salah'); }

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
      case 'getroster': return out_(getRoster_(false));
      case 'roster': auth_(b.pw); return out_(getRoster_(true));
      case 'setroster': auth_(b.pw); return out_(setRoster_(b.siswa));
      case 'setbank': auth_(b.pw); return out_(setBank_(b.bank));
      case 'cektoken': return out_(cekToken_(b.token));
      case 'gettoken': auth_(b.pw); return out_(getToken_());
      case 'shuffletoken': auth_(b.pw); return out_(shuffleToken_());
      case 'list': auth_(b.pw); return out_(list_());
      case 'setkkm': auth_(b.pw); return out_(setKKM_(b.kkm));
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
    jumlah: Number(p.getProperty('TES_JUMLAH') || 0), mode: p.getProperty('TES_MODE') || 'urut', tokenOn: p.getProperty('TOKEN_ON') === '1' };
}
// Jika siswa sudah memasukkan token yang benar, password tidak diperlukan.
function cekTes_(jenis, pw, token) {
  if (jenis !== 'pretes' && jenis !== 'postes') throw new Error('Jenis tes tidak dikenal');
  const t = getTes_();
  let viaToken = false;
  if (token) { try { cekToken_(token); viaToken = true; } catch (e) { viaToken = false; } }
  if (!viaToken && String(pw) !== String(t[jenis])) throw new Error('Password ' + jenis + ' salah. Tanyakan password kepada guru.');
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
  const sh = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(BANK_SHEET), t = getTes_();
  const info = { jumlah: t.jumlah, mode: t.mode, tokenOn: t.tokenOn };
  if (!sh || sh.getLastRow() < 2) return Object.assign({ ok: true, bank: null }, info);
  // Kolom A berisi awal JSON; soal panjang (mis. bergambar) dilanjutkan di kolom E, F, G, ...
  const w = Math.max(4, sh.getLastColumn());
  const bank = sh.getRange(2, 1, sh.getLastRow() - 1, w).getValues().map(function (r) {
    let j = String(r[0] || ''); for (let c = 4; c < r.length; c++) { if (r[c] === '' || r[c] == null) break; j += String(r[c]); }
    try { return JSON.parse(j); } catch (e) { return null; } }).filter(Boolean);
  return Object.assign({ ok: true, bank: bank.length ? bank : null }, info);
}
function setBank_(bank) {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sh = ss.getSheetByName(BANK_SHEET); if (!sh) sh = ss.insertSheet(BANK_SHEET);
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

// ---------- Token tes: 5 huruf kapital, berganti setiap 2 menit ----------
const TOKEN_MS = 120000;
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
