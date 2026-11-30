// frblock.js — 1KB-Block-Diff EU↔FR fuer die Kandidaten-Dateien (Dialoglayer/Font-Jagd).
// Zeigt, WO FR aenderte (Anzahl geaenderter Bytes je 1KB-Block) und die Groesse EU/FR/JP.
const fs = require('fs');
const path = require('path');
const { makeFsm } = require('./iso_fs');
const ROOT = path.resolve(__dirname, '..');
const discs = {
  EU: makeFsm(fs.readFileSync(path.join(ROOT, 'Original_CD', 'Dark Savior (Europe) (Track 1).bin'))),
  FR: makeFsm(fs.readFileSync(path.join(ROOT, '_work', 'fr_track1.bin'))),
};
const TARGETS = ['D_SAVIOR/PROGRAM.496', 'D_SAVIOR/PROGRAM.505', 'D_SAVIOR/PROGRAM.506', 'D_SAVIOR/PROGRAM.507', 'D_SAVIOR/PROGRAM.508', 'D_SAVIOR/PROGRAM.509', 'D_SAVIOR/PROGRAM.514', 'D_SAVIOR/PROGRAM.515', 'D_SAVIOR/PROGRAM.517', 'D_SAVIOR/PROGRAM.381', 'D_SAVIOR/PROGRAM.398', 'D_SAVIOR/PROGRAM.011', 'D_SAVIOR/PROGRAM.030', 'D_SAVIOR/PROGRAM.056', 'D_SAVIOR/PROGRAM.078'];
for (const label of TARGETS) {
  let eu, fr; try { eu = discs.EU.readFile(label); fr = discs.FR.readFile(label); } catch (e) { continue; }
  const n = Math.min(eu.length, fr.length);
  const blocks = [];
  for (let b = 0; b * 1024 < n; b++) {
    let d = 0;
    const s = b * 1024, e = Math.min(n, s + 1024);
    for (let i = s; i < e; i++) if (eu[i] !== fr[i]) d++;
    if (d > 0) blocks.push({ b, d, s });
  }
  // Run-Zusammenfassung
  const runs = [];
  for (const bl of blocks) {
    const last = runs[runs.length - 1];
    if (last && bl.b === last.end + 1) { last.end = bl.b; last.sum += bl.d; }
    else runs.push({ start: bl.b, end: bl.b, sum: bl.d });
  }
  console.log(`\n== ${label}  EU=${eu.length} FR=${fr.length}  geaenderte 1KB-Bloecke: ${blocks.length} ==`);
  for (const r of runs) console.log(`   KB ${r.start}..${r.end} (${r.end - r.start + 1} KB, ${r.sum} diff-B)`);
}
