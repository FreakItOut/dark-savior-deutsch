// r498a.js — Buchdaten in PROGRAM.004: 0x16300..0x25500 analysieren
const fs = require('fs');
const { makeFsm } = require('./iso_fs.js');
const F = makeFsm(fs.readFileSync('Original_CD/Dark Savior (Europe) (Track 1).bin'));
const d = F.readFile('D_SAVIOR/PROGRAM.004');
const A = 0x16300, B = 0x25500;
console.log('Bereich 0x' + A.toString(16) + '..0x' + B.toString(16) + ' = ' + (B - A) + ' B');
// Entropie je 2 KB
for (let base = A; base < B; base += 0x800) {
  const end = Math.min(base + 0x800, B);
  const cnt = new Array(256).fill(0);
  for (let p = base; p < end; p++) cnt[d[p]]++;
  let H = 0;
  for (const c of cnt) if (c) { const pr = c / (end - base); H -= pr * Math.log2(pr); }
  let z = 0; for (let p = base; p < end; p++) if (d[p] === 0) z++;
  console.log('  0x' + base.toString(16) + '  H=' + H.toFixed(2) + '  Null=' + (100 * z / (end - base)).toFixed(0) + '%');
}
// Anfang ansehen
console.log('\nAnfang:');
for (let p = A; p < A + 0x100; p += 16) {
  let h = '', s = '';
  for (let k = 0; k < 16; k++) { const v = d[p + k]; h += v.toString(16).padStart(2, '0') + ' '; s += v >= 32 && v < 127 ? String.fromCharCode(v) : '.'; }
  console.log('  0x' + p.toString(16) + '  ' + h + ' ' + s);
}
