// fr_charset.js — Garian/Nick-Mustersuche auf der FR-Zone (die französischen Char-Codes!)
// FR-Zone @166751..184616: die FR-Records = der französische Text im Record-Format
const fs = require('fs');
const path = require('path');
const { makeFsm } = require('./iso_fs');
const ROOT = path.resolve(__dirname, '..');
const fr = makeFsm(fs.readFileSync(path.join(ROOT, '_work', 'fr_track1.bin')));
const jp = makeFsm(fs.readFileSync(path.join(ROOT, 'Original_CD_JP', 'Dark Savior (Japan) (Track 1).bin')));
const F = fr.readFile('D_SAVIOR/PROGRAM.381'), J = jp.readFile('D_SAVIOR/PROGRAM.381');

const ST = 166751, EN = 184616;

// Stride-4-Units parsen und die "char-Kandidaten" extrahieren:
// Aus der Struktur-Analyse: die Units = [char 00][XX 80 YY 00][page lo]...
// char-Kandidat = byte0 jeder Unit
function units(b, st, en) {
  const U = [];
  for (let o = st; o + 3 < en; o += 4) U.push({ o, b0: b[o], b1: b[o+1], b2: b[o+2], b3: b[o+3] });
  return U;
}
const UF = units(F, ST, EN), UJ = units(J, ST, EN);
console.log('Units: FR=' + UF.length + ' JP=' + UJ.length);

// Wo unterscheiden sich FR/JP in byte0? = die Text-Positionen
const diff0 = [];
for (let i = 0; i < Math.min(UF.length, UJ.length); i++) if (UF[i].b0 !== UJ[i].b0) diff0.push(i);
console.log('byte0-diffs: ' + diff0.length + '/' + Math.min(UF.length, UJ.length));

// Die FR-byte0-Sequenz NUR an den diff-Positionen = der französische Text-Stream!
const seqF = diff0.map(i => UF[i].b0);
const seqJ = diff0.map(i => UJ[i].b0);
console.log('FR-Text-Stream (erste 64): ' + seqF.slice(0, 64).map(v => v.toString(16).padStart(2, '0')).join(' '));
console.log('JP-Text-Stream (erste 64): ' + seqJ.slice(0, 64).map(v => v.toString(16).padStart(2, '0')).join(' '));

// Frequenz der FR-Text-Codes
const h = {};
for (const v of seqF) h[v] = (h[v] || 0) + 1;
const top = Object.entries(h).sort((a, b2) => b2[1] - a[1]).slice(0, 20);
console.log('\nFR-Top-Codes: ' + top.map(([k, n]) => parseInt(k).toString(16) + ':' + n).join(' '));

// Garian-Muster im FR-Stream: 6-Fenster w[1]==w[4], sonst verschieden
const cand = [];
for (let i = 0; i + 6 <= seqF.length; i++) {
  const w = [seqF[i], seqF[i+1], seqF[i+2], seqF[i+3], seqF[i+4], seqF[i+5]];
  if (w[1] !== w[4]) continue;
  if (new Set(w).size !== 5) continue;
  cand.push({ i, w });
}
console.log('\nGarian-Muster im FR-Stream: ' + cand.length);
const aH = {};
for (const c of cand) aH[c.w[1]] = (aH[c.w[1]] || 0) + 1;
console.log("w[1] ('a'-Kandidat): " + Object.entries(aH).sort((x, y) => y[1] - x[1]).slice(0, 10).map(([k, n]) => parseInt(k).toString(16) + ':' + n).join(' '));
for (const c of cand.slice(0, 16)) console.log('  @diff' + c.i + ' (byte @' + (ST + diff0[c.i] * 4) + '): ' + c.w.map(v => v.toString(16).padStart(2, '0')).join(' '));

// Nick-Muster: 4 verschiedene, danach/nachher Kontext
// und: der JP-Stream an denselben Positionen (für die JP↔FR-Zuordnung!)
console.log('\nPaare (JP→FR) an den ersten 48 diff-Positionen:');
const pairs = diff0.slice(0, 48).map(i => UJ[i].b0.toString(16).padStart(2, '0') + '→' + UF[i].b0.toString(16).padStart(2, '0'));
for (let i = 0; i < pairs.length; i += 8) console.log('  ' + pairs.slice(i, i + 8).join(' '));
