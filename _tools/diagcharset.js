// diagcharset.js — EU-Dialogzone: Garian/Nick-Mustersuche + Frequenz + Hexdump
// "Garian" = 6 Zeichen, Position 1 == Position 4 (0-idx: 'a' an 2. und 5. Stelle)
// "Nick" = 4 verschiedene; "Gillian" = [A,B,C,C,B,D,E]
const fs = require('fs');
const path = require('path');
const { makeFsm } = require('./iso_fs');
const ROOT = path.resolve(__dirname, '..');
const eu = makeFsm(fs.readFileSync(path.join(ROOT, 'Original_CD', 'Dark Savior (Europe) (Track 1).bin')));
const jp = makeFsm(fs.readFileSync(path.join(ROOT, 'Original_CD_JP', 'Dark Savior (Japan) (Track 1).bin')));
const E = eu.readFile('D_SAVIOR/PROGRAM.381'), J = jp.readFile('D_SAVIOR/PROGRAM.381');

// Zone: EU 167244..185455 (die EU-seitige Textzone)
const ST = 167244, EN = 185455;
const Z = E.slice(ST, EN);
console.log('EU-Zone: ' + Z.length + ' B');

// 1) Frequenz (Bytes)
const h = new Array(256).fill(0);
for (const v of Z) h[v]++;
const top = h.map((c, v) => [v, c]).sort((a, b2) => b2[1] - a[1]).slice(0, 24);
console.log('\nTop-24 Bytes: ' + top.map(x => x[0].toString(16) + ':' + x[1]).join(' '));

// 2) Garian-Muster: 6-Fenster mit w[1]==w[4], Rest verschieden (Byte-Stream)
const cand1 = [];
for (let i = 0; i + 6 <= Z.length; i++) {
  const w = [Z[i], Z[i+1], Z[i+2], Z[i+3], Z[i+4], Z[i+5]];
  if (w[1] !== w[4]) continue;
  const s = new Set(w);
  if (s.size !== 5) continue; // genau ein Repeat
  if (w[0] === 0 || w[1] === 0) continue;
  cand1.push({ i, w });
}
console.log('\nGarian-Muster (1B): ' + cand1.length + ' Kandidaten');
// die häufigsten w[1]-Werte (der 'a'-Kandidat)
const aH = {};
for (const c of cand1) aH[c.w[1]] = (aH[c.w[1]] || 0) + 1;
console.log('w[1]-Verteilung: ' + Object.entries(aH).sort((x, y) => y[1] - x[1]).slice(0, 8).map(([k, n]) => parseInt(k).toString(16) + ':' + n).join(' '));
// die ersten 12 Kandidaten
for (const c of cand1.slice(0, 12)) console.log('  @' + (ST + c.i) + ': ' + c.w.map(v => v.toString(16).padStart(2, '0')).join(' '));

// 3) 2-Byte-Varianten (BE16 & LE16 & odd-Stream)
for (const [tag, step, off] of [['2B-even', 2, 0], ['2B-odd', 2, 1]]) {
  const Z2 = [];
  for (let i = off; i + 1 < Z.length; i += step) Z2.push(Z[i + 1]); // low-byte
  const cand = [];
  for (let i = 0; i + 6 <= Z2.length; i++) {
    const w = [Z2[i], Z2[i+1], Z2[i+2], Z2[i+3], Z2[i+4], Z2[i+5]];
    if (w[1] !== w[4]) continue;
    const s = new Set(w);
    if (s.size !== 5) continue;
    if (w[1] < 0x20) continue;
    cand.push({ i, w });
  }
  console.log('\nGarian-Muster (' + tag + ', low-bytes): ' + cand.length);
  const aH2 = {};
  for (const c of cand) aH2[c.w[1]] = (aH2[c.w[1]] || 0) + 1;
  console.log('  w[1]-Verteilung: ' + Object.entries(aH2).sort((x, y) => y[1] - x[1]).slice(0, 8).map(([k, n]) => parseInt(k).toString(16) + ':' + n).join(' '));
  for (const c of cand.slice(0, 8)) console.log('  @+' + c.i + ': ' + c.w.map(v => v.toString(16).padStart(2, '0')).join(' '));
}

// 4) Hexdump der Zone-Anfänge (EU + JP-Kontext)
function dh(b, st, en, tag) {
  console.log('-- ' + tag);
  for (let o = st; o < en; o += 16) {
    let s = String(o).padStart(7) + ' ';
    for (let k = o; k < o + 16 && k < en && k < b.length; k++) s += b[k].toString(16).padStart(2, '0') + ' ';
    console.log(s);
  }
}
console.log('');
dh(E, ST, ST + 128, 'EU-Zone-Start @' + ST);
dh(J, 166751, 166751 + 128, 'JP-Zone-Start @166751');
dh(E, 169000, 169128, 'EU @169000 (Mitte)');
