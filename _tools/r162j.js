// r162j.js — 12-Bit-These pruefen: 18-Byte-Records in einem 4-KB-Block
const fs = require('fs');
const { makeFsm } = require('./iso_fs.js');
const EU = makeFsm(fs.readFileSync('Original_CD/Dark Savior (Europe) (Track 1).bin'));
const b = EU.readFile('D_SAVIOR/PROGRAM.514');

// 1) 12-Bit-Werte + Marker-Nibble pruefen
let ok = 0, tot = 0;
for (let o = 0; o + 2 <= b.length; o++) {
  const v = b[o] | ((b[o + 1] >> 4) << 8);
  if ((b[o + 1] & 0x0F) === 0x0F) { ok++; }
  tot++;
}
console.log('Bytes mit Low-Nibble 0xF an Position o+1 (ueberall): ' + ok + '/' + tot + ' = ' + (100 * ok / tot).toFixed(1) + '% (Zufall 6.25%)');

// 2) Wo ist die Dichte der 0x?F-Marker am hoechsten?
console.log('=== Dichte der 0x?F-Marker pro 0x200 ===');
for (let s = 0; s + 0x200 <= b.length; s += 0x200) {
  let c = 0;
  for (let o = s; o < s + 0x200 - 1; o++) if ((b[o + 1] & 0x0F) === 0x0F) c++;
  if (c > 40) console.log('  @0x' + s.toString(16) + ': ' + c + '/512 (' + (100 * c / 511).toFixed(1) + '%)');
}
// 3) Spalten-Entropie bei N=18 in verschiedenen 4-KB-Fenstern
function colH(b, s, e, N, col) {
  const h = new Int32Array(256); let n = 0;
  for (let i = s + col; i < e; i += N) { h[b[i]]++; n++; }
  let H = 0; for (let k = 0; k < 256; k++) if (h[k]) { const p = h[k] / n; H -= p * Math.log2(p); }
  return H;
}
console.log('=== N=18, max. Spaltenentropie-Abweichung pro 4-KB-Fenster ===');
for (let s = 0; s + 0x1000 <= b.length; s += 0x800) {
  const e = s + 0x1000;
  const hs = [];
  for (let c = 0; c < 18; c++) hs.push(colH(b, s, e, 18, c));
  const mn = Math.min(...hs), mx = Math.max(...hs);
  console.log('  @0x' + s.toString(16) + '-0x' + e.toString(16) + ': minH=' + mn.toFixed(2) + ' maxH=' + mx.toFixed(2) + '  ' + hs.map(x => x.toFixed(1)).join(' '));
}
