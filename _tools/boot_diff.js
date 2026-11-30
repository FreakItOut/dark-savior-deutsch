// boot_diff.js - Hex-Diff von 0BOOT.BIN EU vs FR (alle Aenderungen mit Kontext).
// FR's Codshifts (= Vorsprung Sprungtabelle) umpunktieren den Codec-Hack im Code.
const fs = require('fs');
const path = require('path');
const { makeFsm } = require('./iso_fs');
const ROOT = path.resolve(__dirname, '..');
const eu = makeFsm(fs.readFileSync(path.join(ROOT, 'Original_CD', 'Dark Savior (Europe) (Track 1).bin'))).readFile('0BOOT.BIN');
const fr = makeFsm(fs.readFileSync(path.join(ROOT, '_work', 'fr_track1.bin'))).readFile('0BOOT.BIN');
const sectorDiff = JSON.parse(fs.readFileSync(path.join(ROOT, '_work', 'sector_diff.json'), 'utf8'));
const extByName = 0x0A; // 0BOOT extent = 35 hardcoded, via iso_files
const isoDe = JSON.parse(fs.readFileSync(path.join(ROOT, '_work', 'iso_files_de.json'), 'utf8'));
const extBoot = isoDe.find(f => f.file === '0BOOT.BIN').extent;

const positions = [];
for (const lba of sectorDiff.map['0BOOT.BIN'] || []) {
  if (lba < extBoot) continue;
  for (let intra = 0; intra < 2048; intra++) {
    const off = (lba - extBoot) * 2048 + intra;
    if (off >= eu.length || off >= fr.length) break;
    if (eu[off] !== fr[off]) positions.push(off);
  }
}
positions.sort((x, y) => x - y);
const runs = [];
if (positions.length) {
  let s = positions[0], prev = positions[0];
  for (const p of positions.slice(1)) {
    if (p - prev <= 8) { prev = p; continue; }
    runs.push([s, prev]); s = p; prev = p;
  }
  runs.push([s, prev]);
}
console.log('0BOOT EU↔FR Aenderungsrun:', runs.length);
for (const [s0, s1] of runs) {
  const from = Math.max(0, s0 - 32), to = Math.min(Math.min(eu.length, fr.length), s1 + 32);
  console.log(`\nRun @${s0}..${s1} (${s1 - s0 + 1} B)`);
  for (let row = from; row < to; row += 16) {
    const A = Array.from(eu.slice(row, Math.min(row + 16, to))).map(v => v.toString(16).padStart(2, '0')).join(' ');
    const B = Array.from(fr.slice(row, Math.min(row + 16, to))).map(v => v.toString(16).padStart(2, '0')).join(' ');
    const mark = (row >= s0 && row <= s1) ? '>>' : '  ';
    console.log(`${mark} ${row.toString(10).padStart(7)}: EU ${A}`);
    if (A !== B) console.log(`     ${' '.repeat(row.toString(10).length)}: FR ${B}`);
  }
}
console.log('\n(Hinweis: Wenn FR hier Code veraendert hat, koennen wir bei Capstone SH-2-Disassembly den Codec erkennen.)');
