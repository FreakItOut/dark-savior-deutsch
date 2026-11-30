// diff_runs.js - Aggregiert FR-Diff-Run-Laengen PRO Datei. Suche nach Font-Glyph-Edits:
// FR hat pro Akzentznak ca. 32 / 64 / 128 Bytes neu gezeichnet -> solche Runs zeigen die Font-Datei!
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
  const positions = [];
  for (const lba of lbas) {
    if (lba < ext) continue;
    for (let intra = 0; intra < 2048; intra++) {
      const off = (lba - ext) * 2048 + intra;
      if (off >= a.length || off >= b.length) break;
      if (a[off] !== b[off]) positions.push(off);
    }
  }
  positions.sort((x, y) => x - y);
  if (!positions.length) continue;
  // Runs: luecken <= 16 Bytes gehoeren zu einem Run (klein genug, da Glyphs 32 B)
  const runs = [];
  let s = positions[0], prev = positions[0];
  for (const p of positions.slice(1)) {
    if (p - prev <= 16) { prev = p; continue; }
    runs.push([s, prev + 1 - s]); s = p; prev = p;
  }
  runs.push([s, prev + 1 - s]);
  // Klassifiziere Run-Laengen nach Fonttyp: 32/64/96/128 oder 16x16=128, 8x16=64
  let r32 = 0, r64 = 0, r128 = 0, rBig = 0, rSmall = 0, other = 0;
  for (const [s0, L] of runs) {
    if (L === 32) r32++;
    else if (L === 64) r64++;
    else if (L === 128) r128++;
    else if (L > 256) rBig++;
    else if (L <= 8) rSmall++;
    else other++;
  }
  report.push({ label, changed: positions.length, runs: runs.length, r32, r64, r128, rBig, rSmall, other });
}
// Sortiere nach 'am meisten 32B-Runs' (
report.sort((x, y) => (y.r128 * 2 + y.r64 + y.r32 * 2) - (x.r128 * 2 + x.r64 + x.r32 * 2));
console.log('Datei | changed | runs | 32B | 64B | 128B | <=8B | >256B | sonst');
for (const r of report.slice(0, 30)) {
  console.log(`${r.label.padEnd(24)} ${String(r.changed).padStart(7)} ${String(r.runs).padStart(6)} ${String(r.r32).padStart(4)} ${String(r.r64).padStart(4)} ${String(r.r128).padStart(5)} ${String(r.rSmall).padStart(5)} ${String(r.rBig).padStart(6)} ${String(r.other).padStart(5)}`);
}
fs.writeFileSync(path.join(ROOT, '_work', 'diff_runs_report.json'), JSON.stringify(report, null, 2));
const top = report[0];
if (top) console.log(`\nKandidate fÃ¼r Font-Datei: ${top.label} (${top.r128}x128B, ${top.r64}x64B, ${top.r32}x32B, ${top.rSmall}x <=8B)`);
