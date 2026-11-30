// ssverify.js — Der VERBATIM-Test: die Datei 507 = im RAM @0x002B0000?
const fs = require('fs');
const path = require('path');
const { makeFsm } = require('./iso_fs');
const ROOT = path.resolve(__dirname, '..');
const ss = fs.readFileSync('C:/Users/FreakItOut/AppData/Roaming/YabaSanshiro/MK-81304_000.yss');
const eu = makeFsm(fs.readFileSync(path.join(ROOT, 'Original_CD', 'Dark Savior (Europe) (Track 1).bin')));
const eu507 = eu.readFile('D_SAVIOR/PROGRAM.507');
const fr507 = fs.readFileSync(path.join(ROOT, '_work', 'files_fr', 'D_SAVIOR__PROGRAM.507'));

const WRAML = 0x248d1a + 0x110000;
const BASE = WRAML + 0xB0000; // die Saturn 0x002B0000

// Der Test 1: der RAM @0x2B0000+X vs die Datei @X (der Whole-File-Vergleich)
let match = 0, diff = 0;
const firstDiffs = [];
for (let k = 0; k < eu507.length; k++) {
  if (ss[BASE + k] === eu507[k]) match++;
  else {
    diff++;
    if (firstDiffs.length < 10) firstDiffs.push(k);
  }
}
console.log('=== Der Test 1: die Datei vs der RAM @0x2B0000 ===');
console.log('  identisch: ' + match + ' / ' + eu507.length + ' (' + (match / eu507.length * 100).toFixed(1) + '%)');
console.log('  die ersten Diffs @: ' + firstDiffs.map(d => '0x' + d.toString(16)).join(', '));

// Der Test 2: die FR-Datei vs der RAM (ist die RAM-Session die FR?? nein — aber der Vergleich)
match = 0; diff = 0;
for (let k = 0; k < fr507.length; k++) {
  if (ss[BASE + k] === fr507[k]) match++;
}
console.log('\n=== Der Test 2: die FR-Datei vs der RAM @0x2B0000 ===');
console.log('  identisch: ' + match + ' / ' + fr507.length + ' (' + (match / fr507.length * 100).toFixed(1) + '%)');

// Der Test 3: wo liegt die Datei sonst? Die kopf-Suche im ganzen State
const pat = eu507.slice(0, 24);
let hits = [];
for (let i = 0; i + pat.length <= ss.length; i++) {
  let ok = true;
  for (let k = 0; k < pat.length; k++) {
    if (ss[i + k] !== pat[k]) { ok = false; break; }
  }
  if (ok) { hits.push(i); if (hits.length >= 5) break; }
}
console.log('\n=== Der Test 3: der 507-Kopf im ganzen State ===');
console.log('  Treffer: ' + (hits.length ? hits.map(h => '0x' + h.toString(16)).join(', ') : '0'));

// Der Test 4: die Umkehrung — was = @0x2BAFC4 im RAM vs die Datei @0xAFC4 (die Pointer-Zone!)
let m2 = 0;
for (let k = 0; k < 0x400; k++) {
  if (ss[BASE + 0xAFC4 + k] === eu507[0xAFC4 + k]) m2++;
}
console.log('\n=== Der Test 4: die Zone 0x2BAFC4 (der 1. Pointer) vs die Datei 0xAFC4 ===');
console.log('  identisch: ' + m2 + ' / 1024 (' + (m2 / 10.24).toFixed(1) + '%)');

// Der Test 5: die 505-519 = auch verbatim?? (die 505 = die andere Dialog-Datei!)
for (const idx of [505, 506, 508, 509]) {
  const f = eu.readFile('D_SAVIOR/PROGRAM.' + idx);
  let m = 0;
  for (let k = 0; k < f.length; k++) if (ss[BASE + k] === f[k]) m++;
  console.log('  Die ' + idx + ': ' + (m / f.length * 100).toFixed(1) + '% identisch @0x2B0000');
}
