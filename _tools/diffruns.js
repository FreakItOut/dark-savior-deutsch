// diffruns.js — EU↔FR-Diffruns exakt verorten + Run-Kopf-Dumps (EU/FR Seite an Seite)
// CLI: node _tools/diffruns.js <file label>
const fs = require('fs');
const path = require('path');
const { makeFsm } = require('./iso_fs');
const ROOT = path.resolve(__dirname, '..');
const eu = makeFsm(fs.readFileSync(path.join(ROOT, 'Original_CD', 'Dark Savior (Europe) (Track 1).bin')));
const fr = makeFsm(fs.readFileSync(path.join(ROOT, '_work', 'fr_track1.bin')));
const label = process.argv[2] || 'D_SAVIOR/PROGRAM.514';
const a = eu.readFile(label), b = fr.readFile(label);
const n = Math.min(a.length, b.length);
const runs = [];
let i = 0;
while (i < n) {
  if (a[i] !== b[i]) {
    let s = i; while (i < n && a[i] !== b[i]) i++;
    runs.push({ s, e: i, len: i - s });
  } else i++;
}
console.log(`${label}: ${runs.length} Diffruns, ${runs.reduce((x, r) => x + r.len, 0)} diff-B von ${n}`);
runs.sort((x, y) => y.len - x.len);
for (const r of runs.slice(0, 10)) console.log(`  @${r.s}..${r.e} (${r.len} B)`);
function dump(buf, off, nn, tag) {
  console.log(`  ${tag}:`);
  for (let k = 0; k < nn; k += 16) {
    const seg = buf.slice(off + k, off + k + 16);
    const h = [...seg].map(v => v.toString(16).padStart(2, '0')).join(' ');
    const t = [...seg].map(v => (v >= 32 && v < 127) ? String.fromCharCode(v) : '.').join('');
    console.log(`   ${String(off + k).padStart(7)} ${h.padEnd(48)} ${t}`);
  }
}
// Die 2 größten Runs + den ERSTEN Run zeigen
const shown = new Set();
for (const r of [runs[0], runs[1], runs[runs.length - 1]]) {
  if (!r || shown.has(r.s)) continue; shown.add(r.s);
  console.log(`\n== Run @${r.s} (${r.len} B) ==`);
  dump(a, r.s, 96, 'EU');
  dump(b, r.s, 96, 'FR');
}
