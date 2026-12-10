/**
 * VIVABIOLOGY · Server Jaringan Lokal (Node.js)
 * ------------------------------------------------------------------
 * Menjalankan E-Module, Portal Guru, dan Tes dari laptop guru melalui
 * Wi-Fi/hotspot setempat, TANPA internet. Data siswa disimpan di folder
 * "data-lokal" di laptop guru.
 *
 * Cara pakai singkat (lihat README.txt bagian "Mode Jaringan Lokal"):
 *   1. Pasang Node.js (sekali saja).
 *   2. Klik dua kali JALANKAN-SERVER.bat (Windows) atau jalankan:  node server.js
 *   3. Siswa membuka alamat yang tampil, misalnya http://192.168.1.7:3000
 *
 * Tidak memerlukan "npm install": hanya memakai modul bawaan Node.js.
 * Perintah tambahan (perlu internet, cukup sekali):
 *   node server.js --unduh-pustaka   → menyimpan pustaka 3D (Three.js) ke lib/three
 *                                      agar Simulasi Mitosis & Meiosis jalan tanpa internet.
 */
'use strict';
const http = require('http');
const https = require('https');
const fs = require('fs');
const path = require('path');
const os = require('os');
const crypto = require('crypto');

const ROOT = __dirname;
const DATA = path.join(ROOT, 'data-lokal');
const KKM_DEFAULT = 75;
const TOKEN_MS = 300000; // token berganti setiap 5 menit

/* ---------------- penyimpanan ---------------- */
if (!fs.existsSync(DATA)) fs.mkdirSync(DATA, { recursive: true });
const F = {
  config: path.join(DATA, 'pengaturan.json'),
  log: path.join(DATA, 'aktivitas.jsonl'),
  bank: path.join(DATA, 'bank-soal.json'),
  kuis: path.join(DATA, 'bank-kuis.json'),
  pa: path.join(DATA, 'perangkat-ajar.json'),
  paDir: path.join(DATA, 'perangkat-ajar'),
  roster: path.join(DATA, 'daftar-siswa.json'),
};
function bacaJSON(f, d) { try { return JSON.parse(fs.readFileSync(f, 'utf8')); } catch (e) { return d; } }
function tulisJSON(f, v) { const t = f + '.tmp'; fs.writeFileSync(t, JSON.stringify(v, null, 1)); fs.renameSync(t, f); }

let CFG = Object.assign({
  passwordGuru: 'guru123', kkm: KKM_DEFAULT,
  pretes: 'pretes123', postes: 'postes123', durasi: 75, maxPel: 3, jumlah: 0, mode: 'urut', tokenOn: true,
  kuisJumlah: 0, kuisMode: 'urut',
  tokenSecret: '', alamatSiswa: '', port: 3000
}, bacaJSON(F.config, {}));
if (!CFG.tokenSecret) CFG.tokenSecret = crypto.randomUUID();
tulisJSON(F.config, CFG);
const simpanCfg = () => tulisJSON(F.config, CFG);
// Port: variabel PORT > pengaturan guru (Portal Guru > Pengaturan) > 3000
const PORT_AWAL = Number(process.env.PORT) || Number(CFG.port) || 3000;

// Aktivitas siswa: satu baris JSON per aktivitas (tahan listrik padam; tidak menulis ulang seluruh file)
let ROWS = [];
const ADA = new Set();
(function muatLog() {
  if (!fs.existsSync(F.log)) return;
  fs.readFileSync(F.log, 'utf8').split('\n').forEach((l) => {
    if (!l.trim()) return;
    try { const r = JSON.parse(l); if (r && r.id && !ADA.has(r.id)) { ADA.add(r.id); ROWS.push(r); } } catch (e) { /* baris rusak dilewati */ }
  });
})();

/* ---------------- logika (sama dengan server/Code.gs) ---------------- */
const KEYS = ['diterima', 'id', 'waktu', 'sesi', 'nama', 'kelas', 'tanggal', 'jenis', 'bagian',
  'detail', 'jawaban', 'hasil', 'nilai', 'durasi', 'info', 'nisn'];
const s = (v, n) => (v == null ? '' : String(v)).slice(0, n || 5000);
const pad = (n) => String(n).padStart(2, '0');
function waktuLokal(d) { d = d || new Date(); return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()) + ' ' + pad(d.getHours()) + ':' + pad(d.getMinutes()) + ':' + pad(d.getSeconds()); }
function auth(pw) { if (String(pw) !== String(CFG.passwordGuru)) throw new Error('Password salah'); }

function tes() { return { pretes: CFG.pretes, postes: CFG.postes, durasi: CFG.durasi, maxPel: CFG.maxPel, jumlah: CFG.jumlah, mode: CFG.mode, tokenOn: !!CFG.tokenOn }; }
function rosterRows() { return bacaJSON(F.roster, []); }
function rosterMap() { const m = {}; rosterRows().forEach((r) => { m[r.id] = r; }); return m; }

function submit(events) {
  if (!Array.isArray(events) || !events.length) return { ok: true, masuk: 0 };
  const ro = rosterMap(), now = waktuLokal(); let baris = '', n = 0;
  events.slice(0, 300).forEach((d) => {
    if (!d || !d.id || !d.nama || ADA.has(String(d.id))) return;
    const id = s(d.id, 80); ADA.add(id);
    const nilai = d.nilai === '' || d.nilai == null ? '' : (isFinite(Number(d.nilai)) ? Number(d.nilai) : s(d.nilai));
    const r = { diterima: now, id, waktu: s(d.waktu), sesi: s(d.sesi), nama: s(d.nama), kelas: s(d.kelas), tanggal: s(d.tanggal),
      jenis: s(d.jenis), bagian: s(d.bagian), detail: s(d.detail), jawaban: s(d.jawaban), hasil: s(d.hasil), nilai,
      durasi: d.durasi === '' || d.durasi == null ? '' : Number(d.durasi) || 0, info: s(d.info),
      nisn: d.rid && ro[String(d.rid)] ? ro[String(d.rid)].nisn : (/^\d{5,20}$/.test(String(d.nisn || '')) ? String(d.nisn) : '') };
    ROWS.push(r); baris += JSON.stringify(r) + '\n'; n++;
  });
  if (baris) fs.appendFileSync(F.log, baris);
  return { ok: true, masuk: n };
}
function tokenFor(secret, w) {
  let h = 2166136261; const t0 = secret + ':' + w;
  for (let i = 0; i < t0.length; i++) { h ^= t0.charCodeAt(i); h = Math.imul(h, 16777619) >>> 0; }
  let t = '';
  for (let k = 0; k < 5; k++) { h ^= h << 13; h >>>= 0; h ^= h >>> 17; h ^= h << 5; h >>>= 0; t += String.fromCharCode(65 + h % 26); }
  return t;
}
function getToken() { const now = Date.now(), w = Math.floor(now / TOKEN_MS); return { ok: true, token: tokenFor(CFG.tokenSecret, w), sisa: (w + 1) * TOKEN_MS - now, periode: TOKEN_MS, tokenOn: !!CFG.tokenOn }; }
function cekToken(token) {
  const t = String(token || '').trim().toUpperCase(), w = Math.floor(Date.now() / TOKEN_MS);
  if (t.length === 5 && (t === tokenFor(CFG.tokenSecret, w) || t === tokenFor(CFG.tokenSecret, w - 1))) return { ok: true };
  throw new Error('Token salah atau sudah kedaluwarsa. Mintalah token terbaru kepada guru.');
}
function cekTes(jenis, pw, token) {
  if (jenis !== 'pretes' && jenis !== 'postes') throw new Error('Jenis tes tidak dikenal');
  let viaToken = false;
  if (token) { try { cekToken(token); viaToken = true; } catch (e) { viaToken = false; } }
  // Password tes sudah tidak dipakai: tes dibuka dengan token (bila token diwajibkan guru).
  if (!viaToken && CFG.tokenOn) throw new Error('Token salah atau sudah kedaluwarsa. Mintalah token terbaru kepada guru.');
  return { ok: true, durasi: CFG.durasi, maxPel: CFG.maxPel, kkm: CFG.kkm, jumlah: CFG.jumlah, mode: CFG.mode, tokenOn: !!CFG.tokenOn };
}
function setTes(b) {
  if (b.pretes) CFG.pretes = s(b.pretes, 60);
  if (b.postes) CFG.postes = s(b.postes, 60);
  const d = Math.round(Number(b.durasi)), m = Math.round(Number(b.maxPel)), n = Math.round(Number(b.jumlah));
  if (isFinite(d) && d >= 5 && d <= 240) CFG.durasi = d;
  if (isFinite(m) && m >= 1 && m <= 10) CFG.maxPel = m;
  if (isFinite(n) && n >= 0 && n <= 200) CFG.jumlah = n;
  if (b.mode === 'urut' || b.mode === 'acak') CFG.mode = b.mode;
  if (typeof b.tokenOn === 'boolean') CFG.tokenOn = b.tokenOn;
  simpanCfg(); return { ok: true, tes: tes() };
}
function getBank() { const bank = bacaJSON(F.bank, null); return { ok: true, bank: Array.isArray(bank) && bank.length ? bank : null, jumlah: CFG.jumlah, mode: CFG.mode, tokenOn: !!CFG.tokenOn }; }
function setBank(bank) {
  if (Array.isArray(bank) && bank.length > 200) throw new Error('Maksimal 200 soal');
  tulisJSON(F.bank, Array.isArray(bank) ? bank : []); return { ok: true, jumlahBank: Array.isArray(bank) ? bank.length : 0 };
}
// ---------- Bank soal KUIS (Kelola Kuis di Portal Guru) ----------
function getKuis() { const bank = bacaJSON(F.kuis, null); return { ok: true, bank: Array.isArray(bank) && bank.length ? bank : null, jumlah: CFG.kuisJumlah || 0, mode: CFG.kuisMode || 'urut' }; }
function setKuis(b) {
  if (Array.isArray(b.bank)) { if (b.bank.length > 200) throw new Error('Maksimal 200 soal kuis'); tulisJSON(F.kuis, b.bank); }
  const n = Math.round(Number(b.jumlah)); if (isFinite(n) && n >= 0 && n <= 200) CFG.kuisJumlah = n;
  if (b.mode === 'urut' || b.mode === 'acak') CFG.kuisMode = b.mode;
  simpanCfg(); return getKuis();
}
// ---------- Berkas guru: Modul Ajar (pa, disimpan di folder data-lokal/perangkat-ajar; khusus guru) & Bahan Ajar (ba, dibaca siswa) ----------
const FILE_MAX = 25 * 1024 * 1024;
const fDir = (k) => path.join(DATA, k === 'ba' ? 'bahan-ajar' : 'perangkat-ajar');
const fIdx = (k) => path.join(DATA, k === 'ba' ? 'bahan-ajar.json' : 'perangkat-ajar.json');
function fList(k) { const l = bacaJSON(fIdx(k), []); return Array.isArray(l) ? l : []; }
function fUpload(k, b) {
  const m = b.meta || {}, data = String(b.data || ''), url = k === 'ba' ? s(m.url || '', 600) : '';
  if (!data && !url) throw new Error('Berkas kosong');
  if (url && !/^https?:\/\//i.test(url)) throw new Error('Tautan harus diawali http:// atau https://');
  const id = k + Date.now().toString(36) + crypto.randomBytes(3).toString('hex');
  let size = 0;
  if (data) {
    const buf = Buffer.from(data, 'base64'); if (buf.length > FILE_MAX) throw new Error('Berkas terlalu besar (maksimal 25 MB)');
    if (!fs.existsSync(fDir(k))) fs.mkdirSync(fDir(k), { recursive: true });
    fs.writeFileSync(path.join(fDir(k), id), buf); size = buf.length;
  }
  const meta = { id, judul: s(m.judul || m.nama || 'Berkas', 150), jenis: s(m.jenis || 'Lainnya', 60), ket: s(m.ket || '', 300), nama: s(m.nama || '', 150), tipe: s(m.tipe || '', 120), ukuran: size, waktu: new Date().toISOString(), oleh: s(m.oleh || '', 80) };
  if (k === 'ba') { meta.hal = s(m.hal || 'materi', 20); if (url) meta.url = url; }
  meta.topik = s(m.topik || 'Pembelahan Sel', 150);
  const l = fList(k); l.push(meta); tulisJSON(fIdx(k), l); return { ok: true, item: meta };
}
function fGet(k, id) {
  const meta = fList(k).find((x) => x.id === id); if (!meta) throw new Error('Berkas tidak ditemukan');
  if (meta.url) return { ok: true, item: meta, data: '' };
  return { ok: true, item: meta, data: fs.readFileSync(path.join(fDir(k), path.basename(meta.id))).toString('base64') };
}
function fDel(k, id) {
  const l = fList(k), i = l.findIndex((x) => x.id === id); if (i < 0) throw new Error('Berkas tidak ditemukan');
  try { fs.unlinkSync(path.join(fDir(k), path.basename(l[i].id))); } catch (e) {}
  l.splice(i, 1); tulisJSON(fIdx(k), l); return { ok: true };
}
function fOrder(k, ids) { const l = fList(k); if (!Array.isArray(ids)) throw new Error('Urutan tidak valid'); l.sort((a, b) => ids.indexOf(a.id) - ids.indexOf(b.id)); tulisJSON(fIdx(k), l); return { ok: true }; }
// Informasi Bahan Ajar (identitas, CP, TP, ATP) yang menentukan isi E-Module
const fInfo = () => path.join(DATA, 'bahan-ajar-info.json');
function getBahan() { return { ok: true, info: bacaJSON(fInfo(), null), items: fList('ba') }; }
function setBahan(info) {
  if (!info || typeof info !== 'object') throw new Error('Informasi bahan ajar tidak valid');
  const o = {}; ['topik', 'penyusun', 'kurikulum', 'mapel', 'fase', 'kelas', 'materi', 'alokasi'].forEach((k) => { o[k] = s(info[k] || '', 150); });
  ['cp', 'tp', 'atp', 'iktp'].forEach((k) => { o[k] = s(info[k] || '', 20000); }); o.bawaan = info.bawaan !== false; o.waktu = new Date().toISOString();
  if (!o.topik) o.topik = o.materi || 'Pembelahan Sel';
  tulisJSON(fInfo(), o); return { ok: true, info: o };
}
// Salin materi Bahan Ajar ke topik lain (dipakai "Simpan Sebagai Topik Pembelajaran")
function fCopy(k, ids, topik) {
  const l = fList(k), out = [];
  (Array.isArray(ids) ? ids : []).forEach((id) => {
    const it = l.find((x) => x.id === id); if (!it) return;
    const nid = k + Date.now().toString(36) + crypto.randomBytes(3).toString('hex');
    if (!it.url) { try { fs.copyFileSync(path.join(fDir(k), path.basename(it.id)), path.join(fDir(k), nid)); } catch (e) { return; } }
    const c = Object.assign({}, it, { id: nid, topik: s(topik, 150), waktu: new Date().toISOString() }); l.push(c); out.push(c);
  });
  tulisJSON(fIdx(k), l); return { ok: true, items: out };
}
// ---------- Database Topik Pembelajaran: satu catatan per topik (Pendahuluan, bahan ajar, bank kuis, bank tes) ----------
const fTopik = () => path.join(DATA, 'topik-pembelajaran.json');
function topikList(full) { const l = bacaJSON(fTopik(), []); return (Array.isArray(l) ? l : []).map((t) => full ? t : { nama: t.nama, waktu: t.waktu, ringkas: t.ringkas || {} }); }
function topikGet(nama) { const t = bacaJSON(fTopik(), []).find((x) => x.nama === nama); if (!t) throw new Error('Topik pembelajaran tidak ditemukan'); return { ok: true, topik: t }; }
function topikSave(t) {
  if (!t || !String(t.nama || '').trim()) throw new Error('Nama topik pembelajaran wajib diisi');
  const nama = s(String(t.nama).trim(), 150), l = bacaJSON(fTopik(), []);
  const o = Object.assign({}, t, { nama, waktu: new Date().toISOString() });
  const i = l.findIndex((x) => x.nama === nama); if (i >= 0) l[i] = o; else l.push(o);
  if (JSON.stringify(l).length > 150e6) throw new Error('Database topik terlalu besar');
  tulisJSON(fTopik(), l); return { ok: true, nama };
}
function topikDel(nama) { const l = bacaJSON(fTopik(), []).filter((x) => x.nama !== nama); tulisJSON(fTopik(), l); return { ok: true }; }
// ---------- Database Bank Soal Tes: banyak bank soal bernama, masing-masing dengan topik dan jumlah soal ----------
const fDBank = () => path.join(DATA, 'database-bank-soal.json');
const dbRingkas = (x) => ({ id: x.id, nama: x.nama, topik: x.topik, jenis: x.jenis === 'kuis' ? 'kuis' : 'tes', untuk: x.untuk || '', jumlah: x.jumlah, jumlahUji: x.jumlahUji || 0, mode: x.mode || 'urut', sig: x.sig || '', waktu: x.waktu });
function dbankList() { const l = bacaJSON(fDBank(), []); return { ok: true, items: (Array.isArray(l) ? l : []).map(dbRingkas) }; }
function dbankGet(id) { const x = bacaJSON(fDBank(), []).find((y) => y.id === id); if (!x) throw new Error('Bank soal tidak ditemukan di database'); return { ok: true, bank: x }; }
function dbankSave(bk) {
  if (!bk || !String(bk.nama || '').trim()) throw new Error('Nama bank soal wajib diisi');
  if (!Array.isArray(bk.soal) || !bk.soal.length) throw new Error('Bank soal masih kosong');
  if (bk.soal.length > 500) throw new Error('Maksimal 500 soal per bank');
  const l = bacaJSON(fDBank(), []), id = s(bk.id, 60) || ('db' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6));
  const o = { id, nama: s(String(bk.nama).trim(), 150), topik: s(bk.topik, 150), jenis: bk.jenis === 'kuis' ? 'kuis' : 'tes', untuk: ['pretes', 'postes'].includes(bk.untuk) ? bk.untuk : '', jumlah: bk.soal.length, jumlahUji: Math.max(0, Math.min(500, Math.round(+bk.jumlahUji) || 0)),
    mode: bk.mode === 'acak' ? 'acak' : 'urut', sig: s(bk.sig, 40), soal: bk.soal, waktu: new Date().toISOString() };
  const i = l.findIndex((x) => x.id === id); if (i >= 0) l[i] = o; else l.push(o);
  if (JSON.stringify(l).length > 200e6) throw new Error('Database bank soal terlalu besar');
  tulisJSON(fDBank(), l); return { ok: true, item: dbRingkas(o) };
}
function dbankRename(id, nama) {
  nama = s(String(nama || '').trim(), 150); if (!nama) throw new Error('Nama bank soal wajib diisi');
  const l = bacaJSON(fDBank(), []), x = l.find((y) => y.id === id); if (!x) throw new Error('Bank soal tidak ditemukan di database');
  x.nama = nama; tulisJSON(fDBank(), l); return { ok: true, item: dbRingkas(x) };
}
function dbankMeta(id, o) {
  const l = bacaJSON(fDBank(), []), x = l.find((y) => y.id === id); if (!x) throw new Error('Bank soal tidak ditemukan di database');
  if (o.nama != null) { const n = s(String(o.nama).trim(), 150); if (!n) throw new Error('Nama bank soal wajib diisi'); x.nama = n; }
  if (o.untuk != null) x.untuk = ['pretes', 'postes'].includes(o.untuk) ? o.untuk : '';
  tulisJSON(fDBank(), l); return { ok: true, item: dbRingkas(x) };
}
function dbankDel(id) { tulisJSON(fDBank(), bacaJSON(fDBank(), []).filter((x) => x.id !== id)); return { ok: true }; }
function getRoster(full) { return { ok: true, siswa: rosterRows().map((r) => ({ id: r.id, nama: r.nama, kelas: r.kelas, nisn: full ? r.nisn : (r.nisn ? '******' + String(r.nisn).slice(-4) : '') })) }; }
function setRoster(list) {
  if (!Array.isArray(list)) throw new Error('Data siswa tidak valid');
  if (list.length > 2000) throw new Error('Maksimal 2000 siswa');
  const rows = list.filter((r) => r && r.nama && r.kelas).map((r) => ({ id: s(r.id || crypto.randomUUID(), 40), nama: s(r.nama, 80), kelas: s(r.kelas, 30), nisn: String(r.nisn || '').replace(/\D/g, '').slice(0, 20) }));
  tulisJSON(F.roster, rows); return { ok: true, jumlah: rows.length };
}
function setKKM(v) { v = Math.round(Number(v)); if (!isFinite(v) || v < 0 || v > 100) throw new Error('KKM harus 0-100'); CFG.kkm = v; simpanCfg(); return { ok: true, kkm: v }; }
function setPw(baru) { baru = String(baru || '').trim(); if (baru.length < 4) throw new Error('Password guru minimal 4 karakter'); CFG.passwordGuru = baru.slice(0, 60); simpanCfg(); return { ok: true }; }
// Alamat untuk siswa yang diisi manual oleh guru (kosong = otomatis) dan port server
function setAlamat(b) {
  if (b.alamat != null) {
    let a = String(b.alamat).trim().replace(/\/+$/, '');
    if (a && !/^https?:\/\//i.test(a)) a = 'http://' + a;
    if (a && !/^https?:\/\/[a-z0-9.\-]+(:\d{2,5})?$/i.test(a)) throw new Error('Alamat siswa tidak valid. Contoh: http://192.168.1.7:3000');
    CFG.alamatSiswa = a ? a + '/' : '';
  }
  if (b.port != null && b.port !== '') {
    const n = Math.round(Number(b.port));
    if (!isFinite(n) || n < 1024 || n > 65535) throw new Error('Port harus 1024-65535');
    CFG.port = n;
  }
  simpanCfg(); return { ok: true, alamatSiswa: CFG.alamatSiswa, port: CFG.port, portAktif: PORT };
}
function reset() {
  let arsip = '';
  if (ROWS.length) {
    const d = new Date();
    arsip = 'arsip-' + d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()) + '_' + pad(d.getHours()) + '.' + pad(d.getMinutes()) + '.' + pad(d.getSeconds()) + '.jsonl';
    fs.renameSync(F.log, path.join(DATA, arsip));
  }
  ROWS = []; ADA.clear(); return { ok: true, arsip };
}
function aksi(b) {
  switch (b.action) {
    case 'submit': return submit(b.events);
    case 'login': auth(b.pw); return { ok: true, kkm: CFG.kkm, tes: tes() };
    case 'cektes': return cekTes(b.jenis, b.pw, b.token);
    case 'settes': auth(b.pw); return setTes(b);
    case 'getbank': return getBank();
    case 'getkuis': return getKuis();
    case 'palist': auth(b.pw); return { ok: true, items: fList('pa') };
    case 'paupload': auth(b.pw); return fUpload('pa', b);
    case 'paget': auth(b.pw); return fGet('pa', String(b.id || ''));
    case 'padel': auth(b.pw); return fDel('pa', String(b.id || ''));
    case 'getbahan': return getBahan();
    case 'setbahan': auth(b.pw); return setBahan(b.info);
    case 'baupload': auth(b.pw); return fUpload('ba', b);
    case 'bafile': return fGet('ba', String(b.id || ''));
    case 'badel': auth(b.pw); return fDel('ba', String(b.id || ''));
    case 'baorder': auth(b.pw); return fOrder('ba', b.ids);
    case 'bacopy': auth(b.pw); return fCopy('ba', b.ids, b.topik);
    case 'topiklist': auth(b.pw); return { ok: true, items: topikList(false) };
    case 'topikget': auth(b.pw); return topikGet(String(b.nama || ''));
    case 'topiksave': auth(b.pw); return topikSave(b.topik);
    case 'topikdel': auth(b.pw); return topikDel(String(b.nama || ''));
    case 'dbanklist': auth(b.pw); return dbankList();
    case 'dbankget': auth(b.pw); return dbankGet(String(b.id || ''));
    case 'dbanksave': auth(b.pw); return dbankSave(b.bank);
    case 'dbankrename': auth(b.pw); return dbankRename(String(b.id || ''), b.nama);
    case 'dbankdel': auth(b.pw); return dbankDel(String(b.id || ''));
    case 'dbankmeta': auth(b.pw); return dbankMeta(String(b.id || ''), { nama: b.nama, untuk: b.untuk });
    case 'setkuis': auth(b.pw); return setKuis(b);
    case 'getroster': return getRoster(false);
    case 'roster': auth(b.pw); return getRoster(true);
    case 'setroster': auth(b.pw); return setRoster(b.siswa);
    case 'setbank': auth(b.pw); return setBank(b.bank);
    case 'cektoken': return cekToken(b.token);
    case 'gettoken': auth(b.pw); return getToken();
    case 'shuffletoken': auth(b.pw); CFG.tokenSecret = crypto.randomUUID(); simpanCfg(); return getToken();
    case 'list': auth(b.pw); return { ok: true, rows: ROWS, kkm: CFG.kkm };
    case 'setkkm': auth(b.pw); return setKKM(b.kkm);
    case 'setpw': auth(b.pw); return setPw(b.baru);
    case 'setalamat': auth(b.pw); return setAlamat(b);
    case 'reset': auth(b.pw); return reset();
    default: return { ok: false, error: 'Aksi tidak dikenal' };
  }
}

/* ---------------- jaringan ---------------- */
function alamatIP() {
  const out = [];
  Object.entries(os.networkInterfaces()).forEach(([nama, list]) => (list || []).forEach((a) => {
    if (a.family === 'IPv4' && !a.internal && !/^169\.254\./.test(a.address)) out.push({ nama, ip: a.address });
  }));
  // Wi-Fi/hotspot didahulukan, adaptor virtual (VirtualBox, VMware, WSL, Docker) diletakkan di akhir
  const virt = (n) => /virtual|vmware|vbox|wsl|docker|hyper-v|vethernet|loopback/i.test(n);
  return out.sort((a, b) => virt(a.nama) - virt(b.nama));
}

const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.mjs': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8', '.json': 'application/json; charset=utf-8', '.webmanifest': 'application/manifest+json',
  '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.webp': 'image/webp', '.svg': 'image/svg+xml', '.ico': 'image/x-icon',
  '.txt': 'text/plain; charset=utf-8', '.md': 'text/plain; charset=utf-8', '.mp3': 'audio/mpeg', '.mp4': 'video/mp4', '.wasm': 'application/wasm' };
const TERLARANG = /^\/(data-lokal|server)(\/|$)|^\/(server\.js|package\.json)$|\.(bat|sh|command|gs)$/i;

const CDN3 = 'https://cdn.jsdelivr.net/npm/three@0.169.0/';
const PUSTAKA = ['build/three.module.js', 'examples/jsm/controls/OrbitControls.js', 'examples/jsm/geometries/RoundedBoxGeometry.js', 'examples/jsm/utils/BufferGeometryUtils.js'];
const adaPustaka = () => fs.existsSync(path.join(ROOT, 'lib', 'three', 'build', 'three.module.js'));

// Mode lokal: halaman memakai pustaka 3D dari laptop guru (bila sudah diunduh) dan tidak memuat font dari internet
function olahHTML(txt) {
  if (adaPustaka()) txt = txt.split(CDN3).join('/lib/three/');
  return txt.replace(/<link[^>]+fonts\.(googleapis|gstatic)\.com[^>]*>/g, '');
}

function kirim(res, code, body, type, extra) {
  res.writeHead(code, Object.assign({ 'Content-Type': type || 'text/plain; charset=utf-8', 'Cache-Control': 'no-store', 'Access-Control-Allow-Origin': '*' }, extra || {}));
  res.end(body);
}

let PORT = PORT_AWAL;
const server = http.createServer((req, res) => {
  let u;
  try { u = new URL(req.url, 'http://x'); } catch (e) { return kirim(res, 400, 'Bad request'); }
  let p = decodeURIComponent(u.pathname);

  if (req.method === 'OPTIONS') return kirim(res, 204, '', 'text/plain', { 'Access-Control-Allow-Headers': 'Content-Type', 'Access-Control-Allow-Methods': 'GET,POST', 'Access-Control-Allow-Private-Network': 'true', 'Access-Control-Max-Age': '600' });

  if (p === '/exec') {
    if (req.method === 'GET') return kirim(res, 200, JSON.stringify({ ok: true, msg: 'Server Jaringan Lokal VIVABIOLOGY aktif', mode: 'node', kkm: CFG.kkm }), MIME['.json']);
    let body = '';
    req.on('data', (c) => { body += c; if (body.length > 60e6) req.destroy(); });
    req.on('end', () => {
      let b, out;
      try { b = JSON.parse(body || '{}'); } catch (e) { return kirim(res, 200, JSON.stringify({ ok: false, error: 'Format data tidak valid' }), MIME['.json']); }
      try { out = aksi(b); } catch (err) { out = { ok: false, error: String(err && err.message || err) }; }
      kirim(res, 200, JSON.stringify(out), MIME['.json']);
    });
    return;
  }
  if (p === '/viva-config.js') {
    return kirim(res, 200, "window.VIVA_MODE='node';window.VIVA_API_URL=location.origin+'/exec';", MIME['.js']);
  }
  if (p === '/api/info') {
    const sesi = new Set(ROWS.map((r) => r.sesi)).size;
    return kirim(res, 200, JSON.stringify({ ok: true, mode: 'node', port: PORT, portTersimpan: CFG.port, alamatSiswa: CFG.alamatSiswa || '', ip: alamatIP(), pustaka3D: adaPustaka(), aktivitas: ROWS.length, sesi, node: process.version, folderData: DATA }), MIME['.json']);
  }

  if (p.endsWith('/')) p += 'index.html';
  if (TERLARANG.test(p)) return kirim(res, 403, 'Tidak diizinkan');
  const f = path.normalize(path.join(ROOT, p));
  if (!f.startsWith(ROOT)) return kirim(res, 403, 'Tidak diizinkan');
  fs.readFile(f, (err, buf) => {
    if (err) return kirim(res, 404, 'Tidak ditemukan');
    const ext = path.extname(f).toLowerCase(), type = MIME[ext] || 'application/octet-stream';
    if (ext === '.html') return kirim(res, 200, olahHTML(buf.toString('utf8')), type);
    kirim(res, 200, buf, type, { 'Cache-Control': 'no-cache' });
  });
});

function tampilkan() {
  const ips = alamatIP(), garis = '='.repeat(64);
  console.log('\n' + garis);
  console.log('  VIVABIOLOGY · Server Jaringan Lokal (Node.js ' + process.version + ')');
  console.log(garis);
  console.log('  Portal Guru (laptop ini) : http://localhost:' + PORT + '/guru.html');
  if (CFG.alamatSiswa) {
    console.log('  Alamat untuk SISWA       : ' + CFG.alamatSiswa + '   (diisi manual oleh guru)');
    ips.forEach((a) => console.log('     (terdeteksi: ' + a.nama + ')  http://' + a.ip + ':' + PORT + '/'));
  } else if (ips.length) {
    console.log('  Alamat untuk SISWA       : http://' + ips[0].ip + ':' + PORT + '/');
    ips.slice(1).forEach((a) => console.log('     (jaringan lain: ' + a.nama + ')  http://' + a.ip + ':' + PORT + '/'));
  } else {
    console.log('  Laptop belum tersambung ke Wi-Fi/hotspot. Sambungkan dulu, lalu');
    console.log('  jalankan ulang server agar alamat untuk siswa muncul.');
  }
  console.log('  Password guru            : ' + (CFG.passwordGuru === 'guru123' ? 'guru123 (bawaan, sebaiknya diganti)' : '(sesuai pengaturan)'));
  console.log('  Data tersimpan di        : ' + DATA);
  if (!adaPustaka()) console.log('  Catatan: pustaka 3D belum diunduh. Simulasi Mitosis/Meiosis butuh internet.\n           Saat ada internet, jalankan UNDUH-PUSTAKA-3D.bat sekali saja.');
  console.log(garis);
  console.log('  JANGAN tutup jendela ini selama siswa belajar atau mengerjakan tes.');
  console.log('  Tekan Ctrl + C untuk menghentikan server.');
  console.log(garis + '\n');
}

function mulai() {
  server.once('error', (e) => {
    if (e.code === 'EADDRINUSE' && PORT < PORT_AWAL + 9) { PORT++; mulai(); }
    else { console.error('Server gagal dijalankan:', e.message); process.exit(1); }
  });
  server.listen(PORT, '0.0.0.0', tampilkan);
}

/* ---------------- unduh pustaka 3D (sekali, perlu internet) ---------------- */
function unduh(url, tujuan, sisa) {
  return new Promise((ok, gagal) => {
    https.get(url, (r) => {
      if (r.statusCode >= 300 && r.statusCode < 400 && r.headers.location && (sisa || 5) > 0) { r.resume(); return unduh(new URL(r.headers.location, url).href, tujuan, (sisa || 5) - 1).then(ok, gagal); }
      if (r.statusCode !== 200) { r.resume(); return gagal(new Error('HTTP ' + r.statusCode)); }
      fs.mkdirSync(path.dirname(tujuan), { recursive: true });
      const w = fs.createWriteStream(tujuan); r.pipe(w); w.on('finish', () => w.close(ok)); w.on('error', gagal);
    }).on('error', gagal);
  });
}
async function unduhPustaka() {
  console.log('Mengunduh pustaka 3D (Three.js r169, lisensi MIT) ke folder lib/three ...');
  for (const f of PUSTAKA) {
    const tujuan = path.join(ROOT, 'lib', 'three', ...f.split('/'));
    process.stdout.write('  ' + f + ' ... ');
    try { await unduh(CDN3 + f, tujuan); console.log('selesai'); }
    catch (e) { console.log('GAGAL (' + e.message + ')'); console.log('Periksa koneksi internet, lalu coba lagi.'); process.exitCode = 1; return; }
  }
  console.log('Pustaka 3D tersimpan. Simulasi Mitosis & Meiosis kini bisa dibuka tanpa internet di mode jaringan lokal.');
}

if (process.argv.includes('--unduh-pustaka')) unduhPustaka();
else mulai();
