// table505.js — was ändert FR in der 505-Tabelle @33053..36001? BE16-Diff-Pairs
const fs = require('fs');
const path = require('path');
const { makeFsm } = require('./iso_fs');
const ROOT = path.resolve(__dirname, '..');
const eu = makeFsm(fs.readFileSync(path.join(ROOT, 'Original_CD', 'Dark Savior (Europe) (Track 1).bin')));
const fr = makeFsm(fs.readFileSync(path.join(ROOT, '_work', 'fr_track1.bin')));
const A = eu.readFile('D_SAVIOR/PROGRAM.505'), F = fr.readFile('D_SAVIOR/PROGRAM.505');

// Tabelle: startet @33036 mit 8000 ffff, dann BE16-Zähler
console.log('Header @33032..33060:');
for (let o = 33032; o < 33060; o += 2)
  console.log('  @' + o, ((A[o] << 8) | A[o + 1]).toString(16).padStart(4, '0'), '/', ((F[o] << 8) | F[o + 1]).toString(16).padStart(4, '0'));

// Diffs als Paare (EU16/FR16) sammeln
const pairs = new Map();
const list = [];
for (let o = 33053; o <= 36010; o++) {
  if (A[o] !== F[o]) {
    // teste BE16-Ausrichtung: Diff am Odd-Offset?
    list.push([o, A[o], F[o]]);
  }
}
console.log('diffs=' + list.length);
// Nach Position-Klasse: offset gerade (High-Byte) vs ungerade (Low-Byte, bei BE16)
let hi = 0, lo = 0;
for (const [o] of list) (o % 2 === 0 ? hi++ : lo++);
console.log('gerade(high):', hi, ' ungerade(low):', lo);

// erste 40 Diffs mit Nachbarn
for (const [o] of list.slice(0, 24)) {
  const st = o - (o % 2);
  const av = (A[st] << 8) | A[st + 1], fv = (F[st] << 8) | F[st + 1];
  console.log('  @' + st + ' BE16 EU=' + av.toString(16).padStart(4, '0') + ' FR=' + fv.toString(16).padStart(4, '0'));
}
// Liste einzigartiger Paare
const uniq = new Map();
for (const [, a, f] of list) { const k = a + ':' + f; uniq.set(k, (uniq.get(k) || 0) + 1); }
console.log('unique byte-pairs:');
for (const [k, n] of [...uniq].sort((x, y) => y[1] - x[1]).slice(0, 20)) console.log('  ' + k.toString(16).padStart(2, '0') + '→' + k.split(':')[1].padStart(2, '0') + '  x' + n);
