// drift506.js — exakte Diff-Run-Verteilung im 506-Textbereich
const fs = require('fs');
const path = require('path');
const { makeFsm } = require('./iso_fs');
const ROOT = path.resolve(__dirname, '..');
const eu = makeFsm(fs.readFileSync(path.join(ROOT, 'Original_CD', 'Dark Savior (Europe) (Track 1).bin')));
const fr = makeFsm(fs.readFileSync(path.join(ROOT, '_work', 'fr_track1.bin')));
const A = eu.readFile('D_SAVIOR/PROGRAM.506'), F = fr.readFile('D_SAVIOR/PROGRAM.506');

const ST = 150700, EN = 152900;
const R = []; let i = ST;
while (i < EN) {
  if (A[i] !== F[i]) { const st = i; while (i < EN && A[i] !== F[i]) i++; R.push([st, i - st]); }
  else i++;
}
console.log('region ' + ST + '..' + EN + ' len=' + (EN - ST) + ' diff runs=' + R.length + ' diffB=' + R.reduce((s, r) => s + r[1], 0));
for (const [st, ln] of R.concat(Array(32).fill(0)).slice(0, 48)) { if (!st) break; console.log('  @' + st + ' +' + ln); }
console.log('... total ' + R.length);
// Zeige wie FR Region lookt: FR BE16 um 150900..150980
function be16(b, st, n, tag) { let s = tag + ' '; for (let o = st; o < st + n * 2; o += 2) s += ((b[o] << 8) | b[o + 1]).toString(16) + ' '; console.log(s); }
be16(F, 150900, 30, 'FR@150900');
be16(A, 150900, 30, 'EU@150900');
