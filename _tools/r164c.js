// r164c.js — Der Knotenblock in program.004: Grenzen, Histogramm, Struktur
const fs = require('fs');
const { makeFsm } = require('./iso_fs.js');
const EU = makeFsm(fs.readFileSync('Original_CD/Dark Savior (Europe) (Track 1).bin'));
const p4 = EU.readFile('D_SAVIOR/PROGRAM.004');
const SZ = p4.length;

// exakte Grenze finden: laengster zusammenhaengender Bereich mit u16 < 0x800
let bestS = 0, bestE = 0, curS = -1;
for (let o = 0; o + 1 < SZ; o += 2) {
  const v = p4.readUInt16BE(o);
  if (v < 0x800) { if (curS < 0) curS = o; if (o + 2 - curS > bestE - bestS) { bestS = curS; bestE = o + 2; } }
  else curS = -1;
}
console.log('Zusammenhaengender Block u16<0x800: 0x' + bestS.toString(16) + ' .. 0x' + bestE.toString(16) + ' (' + (bestE - bestS) + ' B, ' + ((bestE - bestS) / 2) + ' Worte)');

const hist = new Int32Array(0x800);
for (let o = bestS; o < bestE; o += 2) hist[p4.readUInt16BE(o)]++;
let used = 0, maxV = 0;
for (let i = 0; i < 0x800; i++) if (hist[i]) { used++; if (i > maxV) maxV = i; }
console.log('verschiedene Werte: ' + used + ', Maximum 0x' + maxV.toString(16));
console.log('Werte 0x00-0x83 (Symbolalphabet): ' + (() => { let s = 0; for (let i = 0; i <= 0x83; i++) s += hist[i]; return s; })());
console.log('Werte >= 0x100: ' + (() => { let s = 0; for (let i = 0x100; i < 0x800; i++) s += hist[i]; return s; })());
const top = [...hist].map((v, i) => [i, v]).sort((a, b) => b[1] - a[1]).slice(0, 12);
console.log('haeufigste Werte: ' + top.map(x => '0x' + x[0].toString(16) + ':' + x[1]).join(' '));

console.log('=== erste 0x120 Bytes des Blocks ===');
for (let o = bestS; o < bestS + 0x120; o += 16) {
  let h = '';
  for (let k = o; k < o + 16; k += 2) h += p4.readUInt16BE(k).toString(16).padStart(4, '0') + ' ';
  console.log('  0x' + o.toString(16) + ': ' + h);
}
console.log('=== letzte 0x40 Bytes ===');
for (let o = bestE - 0x40; o < bestE; o += 16) {
  let h = '';
  for (let k = o; k < o + 16; k += 2) h += p4.readUInt16BE(k).toString(16).padStart(4, '0') + ' ';
  console.log('  0x' + o.toString(16) + ': ' + h);
}
console.log('=== Bytes direkt VOR dem Block (0x40) ===');
{
  let h = '';
  for (let o = bestS - 0x40; o < bestS; o += 2) h += p4.readUInt16BE(o).toString(16).padStart(4, '0') + ' ';
  console.log('  ' + h);
}
