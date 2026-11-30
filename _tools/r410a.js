// r410a.js — Buchblock 0x2AE91..0x308A9 statistisch untersuchen (16-Bit-Werte)
const fs = require('fs');
const { makeFsm } = require('./iso_fs.js');
const EU = makeFsm(fs.readFileSync('Original_CD/Dark Savior (Europe) (Track 1).bin'));
const FR = makeFsm(fs.readFileSync('_work/fr_track1.bin'));
const eu = EU.readFile('D_SAVIOR/PROGRAM.496');
const fr = FR.readFile('D_SAVIOR/PROGRAM.496');
const A = 0x2ae91, B = 0x308a9;
console.log('Block 0x' + A.toString(16) + '..0x' + B.toString(16) + ' = ' + (B - A) + ' Bytes, ' + ((B - A) / 2) + ' u16');
const vals = [];
for (let p = A; p + 1 < B; p += 2) vals.push(eu.readUInt16BE(p));
const freq = new Map();
for (const v of vals) freq.set(v, (freq.get(v) || 0) + 1);
const sorted = [...freq].sort((a, b) => b[1] - a[1]);
console.log('Verschiedene Werte: ' + freq.size + '  Max: 0x' + Math.max(...vals).toString(16));
console.log('Haeufigste 20: ' + sorted.slice(0, 20).map(([v, n]) => '0x' + v.toString(16) + ':' + n).join(' '));
console.log('Nullen: ' + (freq.get(0) || 0));
// Zeilenstruktur: Wo sind Nullen gehaeuft?
let zeroRuns = [];
let run = 0, start = 0;
for (let i = 0; i < vals.length; i++) {
  if (vals[i] === 0) { if (run === 0) start = i; run++; }
  else { if (run >= 2) zeroRuns.push([start, run]); run = 0; }
}
console.log('Null-Laeufe >=2: ' + zeroRuns.length + '  Laengen: ' + zeroRuns.slice(0, 30).map(([s, n]) => n).join(','));
// Diff EU/FR: geaenderte u16
let ch = 0, runs = [];
let inRun = false, rs = 0;
for (let p = A; p + 1 < B; p += 2) {
  const d = eu.readUInt16BE(p) !== fr.readUInt16BE(p);
  if (d) { ch++; if (!inRun) { inRun = true; rs = p; } }
  else if (inRun) { inRun = false; runs.push([rs, p]); }
}
if (inRun) runs.push([rs, B]);
console.log('\nFR-Unterschiede: ' + ch + ' u16 in ' + runs.length + ' Laeufen');
console.log('Erste 10 Laeufe: ' + runs.slice(0, 10).map(([a, b]) => '0x' + a.toString(16) + '+0x' + (b - a).toString(16)).join(' '));
