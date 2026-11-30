// codeczone.js — Die 024-Hauptzone @280770+: EU (komprimiert) vs FR (roh) side-by-side
const fs = require('fs');
const path = require('path');
const { makeFsm } = require('./iso_fs');
const ROOT = path.resolve(__dirname, '..');
const eu = makeFsm(fs.readFileSync(path.join(ROOT, 'Original_CD', 'Dark Savior (Europe) (Track 1).bin')));
const fr = makeFsm(fs.readFileSync(path.join(ROOT, '_work', 'fr_track1.bin')));
const jp = makeFsm(fs.readFileSync(path.join(ROOT, 'Original_CD_JP', 'Dark Savior (Japan) (Track 1).bin')));
const E = eu.readFile('D_SAVIOR/PROGRAM.024'), F = fr.readFile('D_SAVIOR/PROGRAM.024'), J = jp.readFile('D_SAVIOR/PROGRAM.024');

const ST = 280770;
function dh(b, st, en, tag) {
  console.log('-- ' + tag);
  for (let o = st; o < en; o += 16) {
    let s = String(o).padStart(7) + ' ';
    for (let k = o; k < o + 16 && k < en && k < b.length; k++) s += b[k].toString(16).padStart(2, '0') + ' ';
    console.log(s);
  }
}
dh(F, ST, ST + 256, 'FR (roh) @280770');
dh(E, ST, ST + 256, 'EU (komprimiert?) @280770');
dh(J, ST, ST + 256, 'JP (roh) @280770');
// FR↔JP in dieser Zone: identisch? (der FR = der JP-Copy + die Edits woanders)
let d = 0;
for (let i = ST; i < ST + 4096; i++) if (F[i] !== J[i]) d++;
console.log('\nFR↔JP diffs @280770..284866: ' + d);
// Die FR-Zonen-Statistik: die Wiederholungs-Struktur (die Records?)
function runsOf(b, st, en) {
  const R = [];
  for (let i = st; i < en; i++) {
    if (b[i] === b[i+1]) {
      if (R.length && R[R.length-1].v === b[i] && R[R.length-1].end === i) R[R.length-1].end++;
      else R.push({ v: b[i], start: i, end: i + 1 });
    }
  }
  return R.filter(r => r.end - r.start >= 3);
}
const repF = runsOf(F, ST, ST + 2048);
console.log('FR-Wiederholungs-Runs (>=3): ' + repF.length);
for (const r of repF.slice(0, 12)) console.log('   byte 0x' + r.v.toString(16) + ' x' + (r.end - r.start) + ' @' + r.start);
const repE = runsOf(E, ST, ST + 2048);
console.log('EU-Wiederholungs-Runs (>=3): ' + repE.length);
for (const r of repE.slice(0, 12)) console.log('   byte 0x' + r.v.toString(16) + ' x' + (r.end - r.start) + ' @' + r.start);
