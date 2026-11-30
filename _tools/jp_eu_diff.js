// jp_eu_diff.js - Findet Aenderungen JP vs EU innerhalb gleich-grosser Dateien und
// zeigt kontextuelle bytes. Ziel: JS Story-Codecspeicher lokalisieren.
const fs = require('fs');
const path = require('path');
const { makeFsm } = require('./iso_fs');
const ROOT = path.resolve(__dirname, '..');
const euFsm = makeFsm(fs.readFileSync(path.join(ROOT, 'Original_CD', 'Dark Savior (Europe) (Track 1).bin')));
const jpFsm = makeFsm(fs.readFileSync(path.join(ROOT, 'Original_CD_JP', 'Dark Savior (Japan) (Track 1).bin')));

const files = process.argv.slice(2).length ? process.argv.slice(2) : [
  'D_SAVIOR/PROGRAM.423', 'D_SAVIOR/PROGRAM.425', 'D_SAVIOR/PROGRAM.428',
  'D_SAVIOR/PROGRAM.352', 'D_SAVIOR/PROGRAM.361', 'D_SAVIOR/PROGRAM.439', 'D_SAVIOR/PROGRAM.495',
];
for (const label of files) {
  let a, b;
  try { a = euFsm.readFile(label); b = jpFsm.readFile(label); } catch (e) { console.log('skip', label); continue; }
  const n = Math.min(a.length, b.length);
  const positions = [];
  for (let i = 0; i < n; i++) if (a[i] !== b[i]) positions.push(i);
  if (!positions.length) { console.log(`${label}: identisch`); continue; }
  // Runs
  const runs = [];
  let s = positions[0], prev = positions[0];
  for (const p of positions.slice(1)) {
    if (p - prev <= 24) { prev = p; continue; }
    runs.push([s, prev]); s = p; prev = p;
  }
  runs.push([s, prev]);
  console.log(`\n== ${label} — ${positions.length} diff-Bytes, ${runs.length} Runs (JP-vs-EU) ==`);
  for (const [s0, s1] of runs.slice(0, 8)) {
    const from = Math.max(0, s0 - 16), to = Math.min(n, s1 + 16);
    console.log(`  Run @${s0}..${s1} (${s1 - s0 + 1} B)`);
    const hexTxt = (buf, o) => Array.from(buf.slice(o, Math.min(o + 16, to))).map(v => v.toString(16).padStart(2, '0')).join(' ');
    const ascTxt = (buf, o) => Array.from(buf.slice(o, Math.min(o + 16, to))).map(v => (v >= 32 && v < 127) ? String.fromCharCode(v) : '.').join('');
    for (let row = from; row < to && row < s0 + 240; row += 16) {
      console.log(`    EU ${row.toString(16).padStart(6, '0')} ${hexTxt(a, row)} | ${ascTxt(a, row)}`);
      console.log(`    JP ${row.toString(16).padStart(6, '0')} ${hexTxt(b, row)} | ${ascTxt(b, row)}`);
    }
  }
}
