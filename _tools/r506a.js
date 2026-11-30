// r506a.js — Byte-Statistik der Item-Datensaetze (Text-Codes?)
const fs = require('fs');
const { makeFsm } = require('./iso_fs.js');
const F = makeFsm(fs.readFileSync('Original_CD/Dark Savior (Europe) (Track 1).bin'));
const d = F.readFile('D_SAVIOR/PROGRAM.004');
const recs = [];
for (let p = 0x17b00; p < 0x17b00 + 0x400; p += 4) {
  const v = d.readUInt32BE(p);
  if (v >= 0x2a9000 && v < 0x2b0000) recs.push(v - 0x292000); else break;
}
console.log('Datensaetze: ' + recs.length);
for (const off of recs.slice(0, 6)) {
  const size = d.readUInt16BE(off);
  const cnt = new Array(256).fill(0);
  for (let i = 2; i < size; i++) cnt[d[off + i]]++;
  const uniq = cnt.filter((c) => c > 0).length;
  let ascii = 0;
  for (let b = 0x20; b < 0x7f; b++) ascii += cnt[b];
  const top = [...cnt.map((c, b) => [b, c])].sort((x, y) => y[1] - x[1]).slice(0, 8);
  console.log('\n0x' + off.toString(16) + ' size=' + size + '  verschiedene=' + uniq + '  ASCII=' + (100 * ascii / (size - 2)).toFixed(0) + '%');
  console.log('  haeufig: ' + top.map(([b, c]) => '0x' + b.toString(16) + ':' + c).join(' '));
  // erste 40 Bytes als Codes
  const codes = [];
  for (let i = 2; i < Math.min(size, 42); i++) codes.push(d[off + i]);
  console.log('  Codes: ' + codes.join(','));
}
