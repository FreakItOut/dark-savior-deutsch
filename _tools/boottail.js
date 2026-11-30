// boottail.js — 0BOOT @403505..415526 (EU vs FR) analyse + ASCII/OrdCheck
const fs = require('fs');
const path = require('path');
const { makeFsm } = require('./iso_fs');
const ROOT = path.resolve(__dirname, '..');
const eu = makeFsm(fs.readFileSync(path.join(ROOT, 'Original_CD', 'Dark Savior (Europe) (Track 1).bin')));
const fr = makeFsm(fs.readFileSync(path.join(ROOT, '_work', 'fr_track1.bin'))); // fix: constant
const A = eu.readFile('0BOOT.BIN'), F = fr.readFile('0BOOT.BIN');
const ST = 403505, EN = 415526;
// printable percentage / structure map
for (const [tag, b] of [['EU', A], ['FR', F]]) {
  console.log('== ' + tag + ' (403505..415526)');
  for (let o = ST; o < EN; o += 1024) {
    const end = Math.min(o + 1024, EN);
    let pr = 0, hi = 0, z = 0, lo = 0, n = end - o;
    for (let k = o; k < end; k++) { const v = b[k]; if (v >= 0x20 && v < 0x7f) pr++; else if (v >= 0x80) hi++; else if (v === 0) z++; else if (v < 0x20) lo++; }
    console.log('  @' + o + '..' + end + ': pr=' + (pr / n * 100).toFixed(0) + '% hi=' + (hi / n * 100).toFixed(0) + '% z=' + (z / n * 100).toFixed(0) + '% lo=' + (lo / n * 100).toFixed(0) + '%');
  }
}
// Seitliche Bisamples FR im Bereich Platzieren
let s = '';
for (let o = 403505; o < 403505 + 256; o++) s += F[o].toString(16).padStart(2, '0') + ' ';
console.log('FR @403505 (erste 256): ' + s);
s = '';
for (let o = 403505; o < 403505 + 256; o++) s += A[o].toString(16).padStart(2, '0') + ' ';
console.log('EU @403505 (erste 256): ' + s);
