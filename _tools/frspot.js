// frspot.js — FR-Eingriffsstellen EU/FR im Detail
const fs = require('fs');
const path = require('path');
const { makeFsm } = require('./iso_fs');
const ROOT = path.resolve(__dirname, '..');
const eu = makeFsm(fs.readFileSync(path.join(ROOT, 'Original_CD', 'Dark Savior (Europe) (Track 1).bin')));
const fr = makeFsm(fs.readFileSync(path.join(ROOT, '_work', 'fr_track1.bin')));

function hex16(b, off, n, tag) {
  console.log('-- ' + tag);
  for (let k = 0; k < n; k += 8) {
    let A = '', F = '';
    for (let j = 0; j < 8; j++) {
      const o = off + k * 2 + j * 2;
      A += (b[0][o] << 8 | b[0][o + 1]).toString(16).padStart(4, '0') + ' ';
      F += (b[1][o] << 8 | b[1][o + 1]).toString(16).padStart(4, '0') + ' ';
    }
    const m = A === F ? '=' : '*';
    console.log('  @' + (off + k * 2) + ' ' + m + ' EU[' + A + '] FR[' + F + ']');
  }
}

const A5 = eu.readFile('D_SAVIOR/PROGRAM.505'), F5 = fr.readFile('D_SAVIOR/PROGRAM.505');
const A6 = eu.readFile('D_SAVIOR/PROGRAM.506'), F6 = fr.readFile('D_SAVIOR/PROGRAM.506');

// 505: BE16-Tabelle um 33053
hex16([A5, F5], 33000, 24, '505 BE16 @33000 (FR-Tabelle)=');
// 506: 8B-Diff @12864 raw
console.log('506 raw @12840..12960');
for (let o = 12840; o < 12960; o += 16) {
  const h = b => [...Array(16)].map((_, k) => b[o + k].toString(16).padStart(2, '0')).join(' ');
  console.log('  @' + o + ' EU ' + h(A6));
  console.log('  @' + o + ' FR ' + h(F6));
}
// 506 BE16 um 142306 und 150780
hex16([A6, F6], 142280, 10, '506 BE16 @142280');
hex16([A6, F6], 150770, 12, '506 BE16 @150770');
