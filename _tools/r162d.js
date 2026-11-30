// r162d.js — EU vs JP + Nullbyte-Verteilung
const fs = require('fs');
const { makeFsm } = require('./iso_fs.js');
const EU = makeFsm(fs.readFileSync('Original_CD/Dark Savior (Europe) (Track 1).bin'));
const JP = makeFsm(fs.readFileSync('Original_CD_JP/Dark Savior (Japan) (Track 1).bin'));

for (const nm of ['507', '514', '515']) {
  let a, b;
  try { a = EU.readFile('D_SAVIOR/PROGRAM.' + nm); b = JP.readFile('D_SAVIOR/PROGRAM.' + nm); } catch (e) { console.log(nm + ': fehlt'); continue; }
  console.log('=== PROGRAM.' + nm + ': EU ' + a.length + ' B, JP ' + b.length + ' B ===');
  const n = Math.min(a.length, b.length);
  let same = 0, first = -1, last = -1;
  for (let i = 0; i < n; i++) if (a[i] === b[i]) { same++; if (first < 0) first = i; last = i; }
  console.log('  identisch ' + same + '/' + n + ' (' + (100 * same / n).toFixed(1) + '%), erster 0x' + first.toString(16) + ', letzter 0x' + last.toString(16));
  let line = '';
  for (let o = 0; o + 0x800 <= n; o += 0x800) {
    let c = 0; for (let i = 0; i < 0x800; i++) if (a[o + i] === b[o + i]) c++;
    line += c === 0 ? ' ' : c < 0x100 ? ',' : c < 0x500 ? '.' : c < 0x700 ? '+' : '=';
    if ((o / 0x800) % 60 === 59) { console.log('   ' + line); line = ''; }
  }
  if (line) console.log('   ' + line);
}

// Nullbytes: Positionen und Laeufe
const a = EU.readFile('D_SAVIOR/PROGRAM.514');
const P = 0xAC, E = a.length;
const zeros = [];
for (let i = P; i < E; i++) if (a[i] === 0) zeros.push(i - P);
console.log('=== 514: ' + zeros.length + ' Nullbytes in ' + (E - P) + ' (' + (100 * zeros.length / (E - P)).toFixed(1) + '%) ===');
console.log('  erste 40 Positionen: ' + zeros.slice(0, 40).map(x => '0x' + x.toString(16)).join(' '));
// Abstands-Histogramm
const dh = {};
for (let i = 1; i < zeros.length; i++) { const d = zeros[i] - zeros[i - 1]; dh[d] = (dh[d] || 0) + 1; }
const top = Object.entries(dh).sort((x, y) => y[1] - x[1]).slice(0, 15);
console.log('  haeufigste Abstaende: ' + top.map(([d, c]) => d + ':' + c).join(' '));
// Wie viele Nullbytes in 64er-Bloecken?
const per = [];
for (let o = P; o < E; o += 64) { let c = 0; for (let i = o; i < Math.min(o + 64, E); i++) if (a[i] === 0) c++; per.push(c); }
const avg = per.reduce((x, y) => x + y, 0) / per.length;
console.log('  Nullbytes pro 64-B-Block: Durchschnitt ' + avg.toFixed(2) + ', min ' + Math.min(...per) + ', max ' + Math.max(...per));
