// ssruns.js — Der Run-basierte Pattern-Scan im 0x1FC4-Block (der Dialog!)
const fs = require('fs');
const path = require('path');
const { makeFsm } = require('./iso_fs');
const ROOT = path.resolve(__dirname, '..');
const eu = makeFsm(fs.readFileSync(path.join(ROOT, 'Original_CD', 'Dark Savior (Europe) (Track 1).bin')));
const E = eu.readFile('D_SAVIOR/PROGRAM.507');
const BLOCK = E.slice(0x1FC4, 0xC6D8);

// 1) Die 5+-Gleich-Laeufe finden
console.log('=== Die Gleich-Laeufe >=4 im Dialogblock ===');
let runs = [];
let i = 0;
while (i < BLOCK.length) {
  let j = i;
  while (j + 1 < BLOCK.length && BLOCK[j + 1] === BLOCK[i]) j++;
  const len = j - i + 1;
  if (len >= 4) runs.push({ o: i, len, v: BLOCK[i] });
  i = j + 1;
}
console.log('Die Laeufe: ' + runs.length);
console.log(runs.slice(0, 30).map(r => '0x' + r.o.toString(16) + '(' + r.len + 'x' + r.v.toString(16) + ')').join(' '));

// 2) Bei jedem 5er-Lauf: das "Though....."-Pattern pruefen (11 Zeichen, Dots ab +6)
const L1 = 'Though.....';
const eq = [], ne = [];
for (let a = 0; a < L1.length; a++) for (let b = a + 1; b < L1.length; b++) (L1[a] === L1[b] ? eq : ne).push([a, b]);
let hits = 0;
for (const r of runs) {
  if (r.len < 5) continue;
  for (const phase of [6, 14]) { // die Dot-Gruppe beginnt bei +6 (5 dots) oder spaeter
    const s = r.o - phase;
    if (s < 0 || s + 11 > BLOCK.length) continue;
    let ok = true;
    for (const [a, b] of eq) if (BLOCK[s + a] !== BLOCK[s + b]) { ok = false; break; }
    if (ok) for (const [a, b] of ne) if (BLOCK[s + a] === BLOCK[s + b]) { ok = false; break; }
    if (ok) { console.log('TREFFER @0x' + s.toString(16) + ' (phase +' + phase + ')'); hits++; }
  }
}
console.log('Die L1-Pattern-Treffer: ' + hits);

// 3) Die Byte-Histogramm-Analyse: ist der Block = Text (wenige Werte) oder Zufall (256 Werte)?
const h = {};
let distinct = 0;
for (const b of BLOCK) { h[b] = (h[b] || 0) + 1; }
distinct = Object.keys(h).length;
const top = Object.entries(h).sort((a, b) => b[1] - a[1]).slice(0, 16);
console.log('\nDie distincten Werte: ' + distinct + '/256');
console.log('Top-16: ' + top.map(([k, v]) => k + ':' + v).join(' '));
// Die Entropie
let ent = 0;
for (const v of Object.values(h)) { const p = v / BLOCK.length; ent -= p * Math.log2(p); }
console.log('Entropie: ' + ent.toFixed(2) + ' bits/byte (Text ~4.5, Zufall ~8.0)');
