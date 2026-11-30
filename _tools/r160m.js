// r160m.js — Vergleich der 4 Storyline-Skripte 507/508/509/517
const fs = require('fs');
const { makeFsm } = require('./iso_fs.js');
const EU = makeFsm(fs.readFileSync('Original_CD/Dark Savior (Europe) (Track 1).bin'));
const F = {};
for (const n of ['507', '508', '509', '517']) F[n] = EU.readFile('D_SAVIOR/PROGRAM.' + n);

function cmp(a, b, na, nb) {
  ints = null;
  let same = 0, first = -1, last = -1;
  const n = Math.min(a.length, b.length);
  for (let i = 0; i < n; i++) if (a[i] === b[i]) { same++; } else { if (first < 0) first = i; last = i; }
  console.log(na + ' vs ' + nb + ': identisch ' + same + '/' + n + ' (' + (100 * same / n).toFixed(1) + '%), erster Diff 0x' + first.toString(16) + ', letzter Diff 0x' + last.toString(16));
  // Gleichheitskarte pro 0x800
  let line = '';
  for (let o = 0; o + 0x800 <= n; o += 0x800) {
    let c = 0; for (let i = 0; i < 0x800; i++) if (a[o + i] === b[o + i]) c++;
    line += (c === 0x800 ? '=' : c > 0x600 ? '+' : c > 0x200 ? '.' : c > 0 ? ',' : ' ');
    if ((o / 0x800) % 74 === 73) { console.log('   ' + line); line = ''; }
  }
  if (line) console.log('   ' + line);
}
var ints;
cmp(F['507'], F['508'], '507', '508');
cmp(F['507'], F['509'], '507', '509');
cmp(F['507'], F['517'], '507', '517');
cmp(F['509'], F['517'], '509', '517');

// Laenge des gemeinsamen Praefixes 507/508 ab Skriptstart
const s507 = 0x1FC4, s508 = 0x211A;
let L = 0;
while (F['507'][s507 + 0x0A + L] === F['508'][s508 + 0x0A + L]) L++;
console.log('Gemeinsamer Block 507/508 (ab Skriptstart+0x0A): ' + L + ' Bytes (0x' + L.toString(16) + ')');
console.log('  danach 507: ' + F['507'].slice(s507 + 0x0A + L, s507 + 0x0A + L + 32).toString('hex'));
console.log('  danach 508: ' + F['508'].slice(s508 + 0x0A + L, s508 + 0x0A + L + 32).toString('hex'));
