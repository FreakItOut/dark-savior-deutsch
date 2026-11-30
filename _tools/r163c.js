// r163c.js — Huffman-Code-Laengen-Tabellen in program.004 finden (Kraft-Summe ~ 1)
const fs = require('fs');
const { makeFsm } = require('./iso_fs.js');
const EU = makeFsm(fs.readFileSync('Original_CD/Dark Savior (Europe) (Track 1).bin'));
const p4 = EU.readFile('D_SAVIOR/PROGRAM.004');
const SZ = p4.length;
console.log('program.004: ' + SZ + ' B');

function kraftLens(b, o, n, maxLen) {
  let sum = 0, used = 0;
  for (let i = 0; i < n; i++) {
    const L = b[o + i];
    if (L === 0) continue;
    if (L > maxLen) return null;
    sum += Math.pow(2, -L);
    used++;
  }
  if (used < n * 0.5) return null;
  return { kraft: sum, used };
}
// Suche Bloecke von 132 Bytes, die als Code-Laengen plausibel sind
const hits = [];
for (let o = 0; o + 132 <= SZ; o++) {
  const r = kraftLens(p4, o, 132, 16);
  if (r && Math.abs(r.kraft - 1) < 0.02) hits.push({ o, ...r });
}
console.log('Treffer mit Kraft~1 (132 Symbole, maxLen 16): ' + hits.length);
for (const h of hits.slice(0, 20)) console.log('  @0x' + h.o.toString(16) + ' kraft=' + h.kraft.toFixed(4) + ' benutzt=' + h.used);

// Variante: 132 Symbole, maxLen 8 (kompakter)
const hits8 = [];
for (let o = 0; o + 132 <= SZ; o++) {
  const r = kraftLens(p4, o, 132, 8);
  if (r && Math.abs(r.kraft - 1) < 0.02) hits8.push({ o, ...r });
}
console.log('Treffer mit Kraft~1 (maxLen 8): ' + hits8.length);
for (const h of hits8.slice(0, 20)) console.log('  @0x' + h.o.toString(16) + ' kraft=' + h.kraft.toFixed(4) + ' benutzt=' + h.used);

// Falls Treffer: Abstaende pruefen (Baeume sollten regelmaessig liegen)
if (hits.length > 1) {
  console.log('Abstaende der ersten Treffer:');
  for (let i = 1; i < Math.min(hits.length, 20); i++) console.log('  ' + (hits[i].o - hits[i - 1].o));
}
