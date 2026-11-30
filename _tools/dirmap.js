// dirmap.js — 506@152794-Directory parsen: die (lo,page)-Paare → die 0f-Entries → Tile-Render
const fs = require('fs');
const path = require('path');
const { makeFsm } = require('./iso_fs');
const ROOT = path.resolve(__dirname, '..');
const eu = makeFsm(fs.readFileSync(path.join(ROOT, 'Original_CD', 'Dark Savior (Europe) (Track 1).bin')));
const B6 = eu.readFile('D_SAVIOR/PROGRAM.506');

// 1) Das Directory: finde die Signatur ff ff ff 11 nahe 152794
let dirStart = -1;
for (let i = 152700; i < 153000 - 4; i++) {
  if (B6[i] === 0xff && B6[i+1] === 0xff && B6[i+2] === 0xff && B6[i+3] === 0x11) { dirStart = i; break; }
}
console.log('Directory-Signatur @' + dirStart);
function dh(b, st, en, tag) {
  console.log('-- ' + tag);
  for (let o = st; o < en; o += 16) {
    let s = String(o).padStart(7) + ' ';
    for (let k = o; k < o + 16 && k < en && k < b.length; k++) s += b[k].toString(16).padStart(2, '0') + ' ';
    console.log(s);
  }
}
dh(B6, dirStart >= 0 ? dirStart : 152780, (dirStart >= 0 ? dirStart : 152780) + 160, 'Directory-Head');

// 2) Die (lo, page)-Paare ab der Signatur+4 parsen; die 0f-Entries sammeln
if (dirStart >= 0) {
  const base = dirStart + 4;
  const entries = [];
  for (let o = base; o + 1 < B6.length; o += 2) {
    const lo = B6[o], page = B6[o + 1];
    if (page === 0x0f) entries.push({ lo, page, idx: (o - base) / 2, at: o });
    // Terminierung?
    if (lo === 0xdd && page === 0x3d) { console.log('Terminal dd 3d @' + o); break; }
  }
  console.log('0f-Entries: ' + entries.length);
  console.log('erste 24 (lo, idx): ' + entries.slice(0, 24).map(e => e.lo.toString(16) + '@' + e.idx).join(' '));
  // die +0x12-Stride-Check: die los der 514-Liste (0x81, 0x93, 0xa5...) finden
  const los = [0x81, 0x93, 0xa5, 0xb7, 0xc9, 0xdb, 0xed];
  console.log('\n514-Glyph-Liste → Directory-Positionen:');
  for (const lo of los) {
    const e = entries.find(x => x.lo === lo);
    console.log('  lo=0x' + lo.toString(16) + ' → ' + (e ? 'dir-idx ' + e.idx + ' (@' + e.at + ')' : 'NICHT GEFUNDEN'));
  }
  // 3) Render-Test: die Directory-Indizes als Tile-Indizes in der 139776-Bank
  function nib(v) { return v === 0 ? ' ' : v <= 4 ? '#' : v <= 8 ? '+' : '.'; }
  function tile(tIdx) {
    const off = 139776 + tIdx * 32;
    if (off + 32 > B6.length) return null;
    const rows = [];
    for (let y = 0; y < 8; y++) {
      let s = '';
      for (let x = 0; x < 4; x++) { const v = B6[off + y * 4 + x]; s += nib(v >> 4) + nib(v & 15); }
      rows.push(s);
    }
    return rows;
  }
  console.log('\nRender (dir-idx als Tile-Idx in 139776):');
  for (const lo of los) {
    const e = entries.find(x => x.lo === lo);
    if (!e) continue;
    const rows = tile(e.idx);
    console.log(' lo=0x' + lo.toString(16) + ' tile#' + e.idx + ' @' + (139776 + e.idx * 32) + ':');
    if (rows) for (const r of rows) console.log('   ' + r);
  }
}
