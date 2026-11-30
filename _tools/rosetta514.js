// rosetta514.js — 514 @181+: die byte0-Sequenz EU(EN) vs FR(FR) + Garian im EU-Stream
const fs = require('fs');
const path = require('path');
const { makeFsm } = require('./iso_fs');
const ROOT = path.resolve(__dirname, '..');
const eu = makeFsm(fs.readFileSync(path.join(ROOT, 'Original_CD', 'Dark Savior (Europe) (Track 1).bin')));
const fr = makeFsm(fs.readFileSync(path.join(ROOT, '_work', 'fr_track1.bin')));
const E = eu.readFile('D_SAVIOR/PROGRAM.514'), F = fr.readFile('D_SAVIOR/PROGRAM.514');

// Die Garian-Cluster @181 — wir parsen ab @181 als stride-4-Units
const ST = 181;
const N = 600;
const seqE = [], seqF = [], seqE2 = [], seqF2 = [];
for (let k = 0; k < N; k++) {
  const o = ST + k * 4;
  seqE.push(E[o]); seqF.push(F[o]);
  seqE2.push(E[o + 1]); seqF2.push(F[o + 1]);
}
console.log('byte0 EU (erste 96): ' + seqE.slice(0, 96).map(v => v.toString(16).padStart(2, '0')).join(' '));
console.log('byte0 FR (erste 96): ' + seqF.slice(0, 96).map(v => v.toString(16).padStart(2, '0')).join(' '));
console.log('\nbyte1 EU (erste 96): ' + seqE2.slice(0, 96).map(v => v.toString(16).padStart(2, '0')).join(' '));
console.log('byte1 FR (erste 96): ' + seqF2.slice(0, 96).map(v => v.toString(16).padStart(2, '0')).join(' '));

// Garian-Muster im EU-byte0-Stream
function garian(seq, tag) {
  const cand = [];
  for (let i = 0; i + 6 <= seq.length; i++) {
    const w = [seq[i], seq[i+1], seq[i+2], seq[i+3], seq[i+4], seq[i+5]];
    if (w[1] !== w[4]) continue;
    if (new Set(w).size !== 5) continue;
    if (w[1] < 0x20) continue;
    cand.push({ i, w });
  }
  console.log('\nGarian (' + tag + '): ' + cand.length);
  const aH = {};
  for (const c of cand) aH[c.w[1]] = (aH[c.w[1]] || 0) + 1;
  console.log("  w[1] ('a'): " + Object.entries(aH).sort((x, y) => y[1] - x[1]).slice(0, 8).map(([k, n]) => parseInt(k).toString(16) + ':' + n).join(' '));
  for (const c of cand.slice(0, 10)) console.log('  @' + c.i + ': ' + c.w.map(v => v.toString(16).padStart(2, '0')).join(' '));
  return cand;
}
garian(seqE, 'EU byte0');
garian(seqF, 'FR byte0');
garian(seqE2, 'EU byte1');

// Roh-Hexdump der Region (beide)
function dh(b, st, en, tag) {
  console.log('-- ' + tag);
  for (let o = st; o < en; o += 16) {
    let s = String(o).padStart(7) + ' ';
    for (let k = o; k < o + 16 && k < en && k < b.length; k++) s += b[k].toString(16).padStart(2, '0') + ' ';
    console.log(s);
  }
}
console.log('');
dh(E, 181, 181 + 256, 'EU.514 @181');
dh(F, 181, 181 + 256, 'FR.514 @181');
