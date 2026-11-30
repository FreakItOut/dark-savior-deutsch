// chars507.js — EU.507 (2b char X)-Records → der ENGLISCHE Char-Stream → Garian-Suche!
const fs = require('fs');
const path = require('path');
const { makeFsm } = require('./iso_fs');
const ROOT = path.resolve(__dirname, '..');
const eu = makeFsm(fs.readFileSync(path.join(ROOT, 'Original_CD', 'Dark Savior (Europe) (Track 1).bin')));
const fr = makeFsm(fs.readFileSync(path.join(ROOT, '_work', 'fr_track1.bin')));
const E = eu.readFile('D_SAVIOR/PROGRAM.507'), F = fr.readFile('D_SAVIOR/PROGRAM.507');

// Head: 01 00 00 00 00, dann stride-4 Records [2b char Xlo Xhi] ab @5
const ST = 5;
function charStream(b, st) {
  const seq = [];
  for (let o = st; o + 3 < b.length; o += 4) {
    if (b[o] !== 0x2b) { seq.push(null); continue; } // kein Record → Marker
    seq.push(b[o + 1]);
  }
  return seq;
}
const seqE = charStream(E, ST), seqF = charStream(F, ST);
console.log('Records: EU=' + seqE.length + ' FR=' + seqF.length);
// Wie viele = echte 2b-Records?
const validE = seqE.filter(v => v !== null).length;
console.log('EU 2b-Records: ' + validE + ' (' + (validE / seqE.length * 100).toFixed(1) + '%)');

// Der EU-Char-Stream (nur die echten Records)
const cs = seqE.filter(v => v !== null);
console.log('\nEU-Char-Stream (erste 96): ' + cs.slice(0, 96).map(v => v.toString(16).padStart(2, '0')).join(' '));

// Frequenz
const h = {};
for (const v of cs) h[v] = (h[v] || 0) + 1;
const top = Object.entries(h).sort((a, b2) => b2[1] - a[1]).slice(0, 24);
console.log('\nTop-24: ' + top.map(([k, n]) => parseInt(k).toString(16) + ':' + n).join(' '));

// Garian-Muster: 6-Fenster w[1]==w[4], Rest verschieden
const cand = [];
for (let i = 0; i + 6 <= cs.length; i++) {
  const w = [cs[i], cs[i+1], cs[i+2], cs[i+3], cs[i+4], cs[i+5]];
  if (w[1] !== w[4]) continue;
  if (new Set(w).size !== 5) continue;
  cand.push({ i, w });
}
console.log('\nGarian-Muster: ' + cand.length);
const aH = {};
for (const c of cand) aH[c.w[1]] = (aH[c.w[1]] || 0) + 1;
console.log("w[1] ('a'): " + Object.entries(aH).sort((x, y) => y[1] - x[1]).slice(0, 10).map(([k, n]) => parseInt(k).toString(16) + ':' + n).join(' '));
for (const c of cand.slice(0, 16)) console.log('  @rec' + c.i + ': ' + c.w.map(v => v.toString(16).padStart(2, '0')).join(' '));

// Nick-Muster: 4 verschiedene + der Kontext
// und: die FR-Stream-Diffs an denselben Positionen (die französischen Codes!)
let same = 0, diff = 0;
const pairs = [];
for (let i = 0; i < Math.min(seqE.length, seqF.length); i++) {
  if (seqE[i] === null || seqF[i] === null) continue;
  if (seqE[i] === seqF[i]) same++; else { diff++; pairs.push([i, seqE[i], seqF[i]]); }
}
console.log('\nEU↔FR Records: gleich=' + same + ' verschieden=' + diff);
console.log('Die ersten 40 Unterschiede (rec: EU→FR):');
const strs = pairs.slice(0, 40).map(p => p[0] + ':' + p[1].toString(16) + '→' + p[2].toString(16));
for (let i = 0; i < strs.length; i += 6) console.log('  ' + strs.slice(i, i + 6).join('  '));
