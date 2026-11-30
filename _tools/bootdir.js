// bootdir.js — 0BOOT@400002-Directory: die (lo,page)-Paare + die 514-Glyph-Positionen
const fs = require('fs');
const path = require('path');
const { makeFsm } = require('./iso_fs');
const ROOT = path.resolve(__dirname, '..');
const eu = makeFsm(fs.readFileSync(path.join(ROOT, 'Original_CD', 'Dark Savior (Europe) (Track 1).bin')));
const fr = makeFsm(fs.readFileSync(path.join(ROOT, '_work', 'fr_track1.bin')));
const A0 = eu.readFile('0BOOT.BIN'), F0 = fr.readFile('0BOOT.BIN');

// 1) Die Struktur @400002 ansehen
function dh(b, st, en, tag) {
  console.log('-- ' + tag);
  for (let o = st; o < en; o += 16) {
    let s = String(o).padStart(7) + ' ';
    for (let k = o; k < o + 16 && k < en && k < b.length; k++) s += b[k].toString(16).padStart(2, '0') + ' ';
    console.log(s);
  }
}
dh(A0, 399990, 400130, 'EU-0BOOT @399990 (Directory-Head?)');
dh(F0, 399990, 400130, 'FR-0BOOT @399990');

// 2) Die (lo,page)-Paare ab 400002: die 0f-Entries + die Gesamtstruktur
// Variante A: ab 400002 direkt; Variante B: die Signatur suchen
for (const [tag, b] of [['EU', A0], ['FR', F0]]) {
  // suche ff ff ff 11 im Bereich 399000..401000
  let sig = -1;
  for (let i = 399000; i < 401000 - 4; i++) {
    if (b[i] === 0xff && b[i+1] === 0xff && b[i+2] === 0xff && b[i+3] === 0x11) { sig = i; break; }
  }
  console.log(tag + ': ff-ff-ff-11 Signatur @' + sig);
  const start = sig >= 0 ? sig + 4 : 400002;
  // Paare parsen bis zum Terminierungsmuster (dd 3d) oder 2000 Einträge
  const entries = [];
  let o = start;
  while (o + 1 < b.length && entries.length < 3000) {
    const lo = b[o], page = b[o + 1];
    if (lo === 0xdd && page === 0x3d) { console.log(tag + ': Terminal @' + o + ' (entries=' + entries.length + ')'); break; }
    entries.push({ lo, page, idx: entries.length, at: o });
    o += 2;
  }
  const pages = {};
  for (const e of entries) pages[e.page] = (pages[e.page] || 0) + 1;
  console.log(tag + ': entries=' + entries.length + ' pages: ' + Object.entries(pages).map(([p, n]) => '0x' + parseInt(p).toString(16) + ':' + n).join(' '));
  // die 0f-Entries
  const f0 = entries.filter(e => e.page === 0x0f);
  console.log(tag + ': 0f-Entries=' + f0.length + '  erste 32 los: ' + f0.slice(0, 32).map(e => e.lo.toString(16)).join(' '));
  // die 514-Glyph-Positionen
  const los = [0x81, 0x93, 0xa5, 0xb7, 0xc9, 0xdb, 0xed];
  console.log(tag + ': 514-Glyph-Positionen im Directory:');
  for (const lo of los) {
    const e = f0.find(x => x.lo === lo);
    console.log('   (0f,' + lo.toString(16) + ') → dir-position ' + (e ? e.idx : '—'));
  }
  // die FR-Liste
  const frLos = [0x9e, 0xb0, 0xc2, 0xd4, 0xe6, 0xf8];
  console.log(tag + ': FR-514-Positionen:');
  for (const lo of frLos) {
    const e = f0.find(x => x.lo === lo);
    console.log('   (0f,' + lo.toString(16) + ') → dir-position ' + (e ? e.idx : '—'));
  }
}
