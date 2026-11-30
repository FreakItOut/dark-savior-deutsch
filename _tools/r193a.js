// r193a.js — Glyphentabelle in 0BOOT.BIN finden und als ASCII-Kunst ausgeben
const fs = require('fs');
const { makeFsm } = require('./iso_fs.js');
const EU = makeFsm(fs.readFileSync('Original_CD/Dark Savior (Europe) (Track 1).bin'));
const B = EU.readFile('0BOOT.BIN');
fs.writeFileSync('_work/0BOOT_eu.bin', B);
const art = (a, off) => {
  const rows = [];
  for (let y = 0; y < 8; y++) {
    const v = B[off + y];
    let s = '';
    for (let x = 7; x >= 0; x--) s += (v >> x) & 1 ? '#' : '.';
    rows.push(s);
  }
  return rows;
};
// Suche nach dem 'A'-Muster
const A = [0x38, 0x44, 0x82, 0xfe, 0x80, 0x80, 0x42, 0x3c];
const hits = [];
for (let i = 0; i < B.length - 8; i++) {
  let ok = true;
  for (let k = 0; k < 8; k++) if (B[i + k] !== A[k]) { ok = false; break; }
  if (ok) hits.push(i);
}
console.log("'A'-Glyph gefunden bei: " + hits.map(h => '0x' + h.toString(16)).join(', '));
for (const h of hits.slice(0, 6)) {
  console.log('');
  console.log('--- Umgebung 0x' + h.toString(16) + ' ---');
  for (let g = -3; g <= 5; g++) {
    const off = h + g * 8;
    const rows = art(B, off);
    console.log('  glyph@0x' + off.toString(16) + '   ' + rows.slice(0, 4).join(' | '));
  }
}
