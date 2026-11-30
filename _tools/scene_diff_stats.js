// scene_diff_stats.js - Verteilung der FR-Aenderungen pro Datei (per 1KB-Block)
// Ziel: sehen, wo FR AUTHENtisch den Coded-/Glyph-Layer bearbeitet hat.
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

const report = [];
for (const [label, lbas] of Object.entries(sectorDiff.map)) {
  if (!(label.startsWith('D_SAVIOR') || label === '0BOOT.BIN')) continue;
  let a, b;
  try { a = euFsm.readFile(label); b = frFsm.readFile(label); } catch (e) { continue; }
  const ext = extByName[label] ?? 35;
  const BLOCK = 1024;
  const nBlocks = Math.cardify = Math.ceil(a.length / BLOCK);
  const blocks = new Array(nBlocks).fill(0);
  for (const lba of lbas) {
    if (lba < ext) continue;
    for (let intra = 0; intra < 2048; intra++) {
      const off = (lba - ext) * 2048 + intra;
      if (off >= a.length || off >= b.length) break;
      if (a[off] !== b[off]) blocks[Math.floor(off / BLOCK)]++;
    }
  }
  const total = blocks.reduce((s, v) => s + v, 0);
  if (total === 0) continue;
  // Top Blocke
  const tops = blocks.map((c, i) => ({ i, c })).filter(x => x.c > 0)
    .sort((x, y) => y.c - x.c).slice(0, 8);
  const spread = Math.sqrt([...blocks].reduce((s, v) => s + v * v, 0) / Math.max(1, blocks.length));
  report.push({ label, total, spread: +spread.toFixed(1), size: a.length, top: tops.map(t => `${t.i}KB(${t.c})`).join(' ') });
}
report.sort((x, y) => y.total - x.total);
console.log('Datei | total Diff | spread | top 1KB-Blöcke (Blockindex (Diff bytes))');
for (const r of report.slice(0, 30)) console.log(`${r.label.padEnd(24)} ${String(r.total).padStart(7)}  ${String(r.spread).padStart(5)} | ${r.top}`);
fs.writeFileSync(path.join(ROOT, '_work', 'scene_diff_stats.json'), JSON.stringify(report, null, 2));
