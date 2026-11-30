// compare3.js — Region-Kartierung: EU↔JP-Diff vs EU↔FR-Diff pro<HTMLInputElement>
// Textregion = EU≠JP UND EU≠FR; GFX-Sprachunabhängig = EU=JP aber EU≠FR; GFX-Shared = EU=JP=FR
const fs = require('fs');
const path = require('path');
const { makeFsm } = require('./iso_fs');
const ROOT = path.resolve(__dirname, '..');
const eu = makeFsm(fs.readFileSync(path.join(ROOT, 'Original_CD', 'Dark Savior (Europe) (Track 1).bin')));
const jp = makeFsm(fs.readFileSync(path.join(ROOT, 'Original_CD_JP', 'Dark Savior (Japan) (Track 1).bin')));
const fr = makeFsm(fs.readFileSync(path.join(ROOT, '_work', 'fr_track1.bin')));
const label = process.argv[2] || 'D_SAVIOR/PROGRAM.507';
const a = eu.readFile(label);
let j, f;
try { j = jp.readFile(label); } catch { j = null; }
try { f = fr.readFile(label); } catch { f = null; }
const n = Math.min(a.length, j ? j.length : Infinity, f ? f.length : Infinity);
function runs(A, B, lim) {
  const out = []; let i = 0;
  while (i < Math.min(lim, A.length, B.length)) {
    if (A[i] !== B[i]) { const s = i; while (i < Math.min(lim, A.length, B.length) && A[i] !== B[i]) i++; out.push([s, i]); }
    else i++;
  }
  return out;
}
const rJ = j ? runs(a, j, n) : [];
const rF = f ? runs(a, f, n) : [];
function blocks(r) {
  // zu Blöcken >200 B zusammenfassen
  const merged = [];
  for (const [s, e] of r) {
    if (merged.length && s - merged[merged.length - 1][1] < 256) merged[merged.length - 1][1] = e;
    else merged.push([s, e]);
  }
  return merged.filter(([s, e]) => e - s > 200);
}
const BJ = blocks(rJ), BF = blocks(rF);
console.log(`EU↔JP Blöcke ${BJ.length} (${Math.round(n * rJ.length / n * 100)? '' : ''}) régime`);
console.log(`${label}: n=${n} EUJPdiff=${(BJ.reduce((x, [s, e]) => x + e - s, 0)).toLocaleString()} B, EUFRdiff=${(BF.reduce((x, [s, e]) => x + e - s, 0)).toLocaleString()} B`);
function classify(o) {
  const inJ = BJ.some(([s, e]) => o >= s - 256 && o < e + 256);
  const inF = BF.some(([s, e]) => o >= s - 256 && o < e + 256);
  return inJ && inF ? 'TEXT(J+F)' : inF ? 'FR-GFX' : inJ ? 'JP-verändert' : 'Shared';
}
// union of all block starts, sorted
const all = [...BJ.map(([s, e]) => ({ o: s, e, t: 'JP' })), ...BF.map(([s, e]) => ({ o: s, e, t: 'FR' }))]
  .sort((x, y) => x.o - y.o);
// merged display: walk boundaries
const marks = new Set();
for (const { o } of all) marks.add(Math.max(0, o - 100));
const arr = [...marks].sort((a, b) => a - b);
for (let i = 0; i < arr.length; i++) {
  const o = arr[i];
  const e = i + 1 < arr.length ? arr[i + 1] : n;
  const c = classify(o + 100);
  console.log(`${o.toLocaleString().padStart(9)}..${e.toLocaleString().padStart(9)}  ${' '.repeat(Math.max(0, 9 - e.toLocaleString().length))} ${c}`);
}
