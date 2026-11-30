// lzdetect.js — Die LZSS-Format-Detektion: die Histogramm-Flag-Signatur + die Struktur-Tests
const fs = require('fs');
const path = require('path');
const { makeFsm } = require('./iso_fs');
const ROOT = path.resolve(__dirname, '..');
const eu = makeFsm(fs.readFileSync(path.join(ROOT, 'Original_CD', 'Dark Savior (Europe) (Track 1).bin')));
const fr = makeFsm(fs.readFileSync(path.join(ROOT, '_work', 'fr_track1.bin')));
const E = eu.readFile('D_SAVIOR/PROGRAM.507'), F = fr.readFile('D_SAVIOR/PROGRAM.507');

const ST = 8134, EN = 50902;
const Z = E.slice(ST, EN);
console.log('Zone: ' + Z.length + ' B');

// 1) Histogramm
const h = new Array(256).fill(0);
for (const v of Z) h[v]++;
const top = h.map((c, v) => [v, c]).sort((a, b2) => b2[1] - a[1]).slice(0, 16);
console.log('Top-16 Bytes: ' + top.map(x => '0x' + x[0].toString(16).padStart(2, '0') + ':' + x[1] + ' (' + (x[1] / Z.length * 100).toFixed(1) + '%)').join('  '));
// Der Flag-Kandidat = die Frequenz ~1/9 (11.1%)
console.log('\nFlag-Kandidaten (Frequenz 8-14%): ' + top.filter(x => x[1] / Z.length > 0.08 && x[1] / Z.length < 0.14).map(x => '0x' + x[0].toString(16)).join(' '));

// 2) Der 0xFF-Vergleich: FR-Zone (der französische komprimierte!)
const ZF = F.slice(ST, EN);
const hF = new Array(256).fill(0);
for (const v of ZF) hF[v]++;
const topF = hF.map((c, v) => [v, c]).sort((a, b2) => b2[1] - a[1]).slice(0, 16);
console.log('FR Top-16: ' + topF.map(x => '0x' + x[0].toString(16).padStart(2, '0') + ':' + x[1]).join('  '));

// 3) Der Struktur-Test: die 0xFF-Positionen — der Abstand = 9?? (die LZSS-Flag-per-9)
function flagGaps(b, st, en, flagVal) {
  const gaps = [];
  let last = -1;
  for (let i = st; i < en; i++) {
    if (b[i] === flagVal) { if (last >= 0) gaps.push(i - last); last = i; }
  }
  return gaps;
}
for (const fv of [0xff, 0x7f, 0x00]) {
  const gaps = flagGaps(E, ST, ST + 4096, fv);
  if (gaps.length < 5) continue;
  const avg = gaps.reduce((s, v) => s + v, 0) / gaps.length;
  // die Verteilung
  const h2 = {};
  for (const g of gaps) h2[g] = (h2[g] || 0) + 1;
  const topG = Object.entries(h2).sort((a, b2) => b2[1] - a[1]).slice(0, 5);
  console.log('0x' + fv.toString(16) + '-Gaps (erste 4 kB): n=' + gaps.length + ' avg=' + avg.toFixed(1) + ' top: ' + topG.map(([k, n]) => k + ':' + n).join(' '));
}
// 4) Die Roh-Dump der Zone-Starts (die ersten 128 B für die Struktur-Sicht)
function dh(b, tag) {
  console.log('-- ' + tag);
  for (let o = ST; o < ST + 128; o += 16) {
    let s = String(o).padStart(7) + ' ';
    for (let k = o; k < o + 16; k++) s += b[k].toString(16).padStart(2, '0') + ' ';
    console.log(s);
  }
}
dh(E, 'EU-Zone-Start');
dh(F, 'FR-Zone-Start');
