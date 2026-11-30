// tiny_context.js - Zeigt Rohbytes (EU vs FR) im Kontext um die <=8B-Runs in den Small-Files.
const fs = require('fs');
const path = require('path');
const { makeFsm } = require('./iso_fs');
const ROOT = path.resolve(__dirname, '..');
const euBin = fs.readFileSync(path.join(ROOT, 'Original_CD', 'Dark Savior (Europe) (Track 1).bin'));
const frBin = fs.readFileSync(path.join(ROOT, '_work', 'fr_track1.bin'));
const euFsm = makeFsm(euBin), frFsm = makeFsm(frBin);
const sectorDiff = JSON.parse(fs.readFileSync(path.join(ROOT, '_work', 'sector_diff.json'), 'utf8'));
const isoDe = JSON.parse(fs.readFileSync(path.join(ROOT, '_work', 'iso_files_de.json'), 'utf8'));
const extByName = Object.fromEntries(isoDe.map(f => [f.file, f.extent]));

const files = process.argv.slice(2).length ? process.argv.slice(2) : ['D_SAVIOR/PROGRAM.008', 'D_SAVIOR/PROGRAM.013'];
for (const label of files) {
  let a, b;
  try { a = euFsm.readFile(label); b = frFsm.readFile(label); } catch (e) { continue; }
  const ext = extByName[label] ?? 35;
  const positions = [];
  for (const lba of sectorDiff.map[label] || []) {
    if (lba < ext) continue;
    for (let intra = 0; intra < 2048; intra++) {
      const off = (lba - ext) * 2048 + intra;
      if (off >= a.length || off >= b.length) break;
      if (a[off] !== b[off]) positions.push(off);
    }
  }
  positions.sort((x, y) => x - y);
  // Runs
  const runs = [];
  let s = positions[0], prev = positions[0];
  for (const p of positions.slice(1)) {
    if (p - prev <= 16) { prev = p; continue; }
    runs.push([s, prev]); s = p; prev = p;
  }
  runs.push([s, prev]);
  console.log(`\n== ${label} — ${positions.length} geaenderte Bytes in ${runs.length} Runs ==`);
  for (const [s0, s1] of runs) {
    const from = Math.max(0, s0 - 16);
    const to = Math.min(a.length, s1 + 16);
    console.log(`  Run @${s0}..${s1} (${s1 - s0 + 1} B)`);
    // hex rows EU and FR
    for (let row = from; row < to; row += 16) {
      const hexA = a.slice(row, Math.min(row + 16, to)).map(v => v.toString(16).padStart(2, '0')).join(' ');
      const hexB = b.slice(row, Math.min(row + 16, to)).map(v => v.toString(16).padStart(2, '0')).join(' ');
      const mark = (row >= s0 && row <= s1) ? '>>' : '  ';
      console.log(`${mark} ${row.toString(16).padStart(5, '0')}: EU ${hexA}`);
      if (hexA !== hexB) console.log(`  ${' '.repeat(row.toString(16).length)}: FR ${hexB}`);
    }
  }
}
