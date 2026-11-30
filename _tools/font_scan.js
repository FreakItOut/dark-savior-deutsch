// font_scan.js - Sucht Font-Atlas-Kandidaten: Runs von 8x8-4bpp-Tiles mit LOW Palette-Diversität
// (Fontfarben: wenige Palettenindizes, haeufig 2-3 Werte). Repräsentant Biler + Ranges laden.
const fs = require('fs');
const path = require('path');
const { makeFsm } = require('./iso_fs');
const ROOT = path.resolve(__dirname, '..');
const euBin = fs.readFileSync(path.join(ROOT, 'Original_CD', 'Dark Savior (Europe) (Track 1).bin'));
const euFsm = makeFsm(euBin);
const frBin = fs.readFileSync(path.join(ROOT, '_work', 'fr_track1.bin'));
const frFsm = makeFsm(frBin);

function nibbles(buf, off, nTiles) {
  const vals = [];
  for (let t = 0; t < nTiles; t++) for (let b = 0; b < 32; b++) {
    const v = buf[off + t * 32 + b];
    vals.push((v >> 4) & 0xF, v & 0xF);
  }
  return vals;
}
function score(vals) {
  const count = new Uint8Array(16);
  for (const v of vals) count[v]++;
  const distinct = count.filter(c => c > 0).length;
  const dom = Math.max(...count);
  return { distinct, dom: dom / vals.length, count: Array.from(count) };
}
// Fontglyphs sind 2-3 Farben und dominanter background > 50 %
function isFontTile(stats) { return stats.distinct <= 3 && stats.dom > 0.48; }

function scanFile(label) {
  const buf = euFsm.readFile(label);
  const nT = Math.floor(buf.length / 32);
  const res = [];
  let run = 0, runStart = -1;
  for (let t = 0; t < nT; t++) {
    const st = score(nibbles(buf, t * 32, 1));
    if (isFontTile(st)) { if (run === 0) runStart = t; run++; }
    else { if (run >= 16) res.push({ start: runStart, len: run }); run = 0; }
  }
  if (run >= 16) res.push({ start: runStart, len: run });
  return res;
}

const allFiles = Object.keys(JSON.parse(fs.readFileSync(path.join(ROOT, '_work', 'iso_files_de.json'), 'utf8')))
  .filter(f => f.startsWith('D_SAVIOR') || f === '0BOOT.BIN');
const out = [];
for (const label of allFiles) {
  try {
    const hits = scanFile(label);
    for (const h of hits) if (h.len >= 16) out.push({ label, ...h });
  } catch (e) { continue; }
}
out.sort((x, y) => y.len - x.len);
console.log('Font-Kandidaten (Runs mit 16+ Tiles, LOW Palette-Diversität):', out.length);
for (const r of out.slice(0, 40)) console.log(`  ${r.label}@t${r.start} len=${r.len} tiles (${r.len * 8}x8 px)`);
fs.writeFileSync(path.join(ROOT, '_work', 'font_candidates.json'), JSON.stringify(out.slice(0, 200), null, 2));

// Jetzt FR-Beweis: gleiche Bereiche FR -> ist die FR-Disc dort *equal* oder *geändert*?
// Wenn FR dort übersetzt hat, unterscheiden sie sich; wenn nicht, liegen sie unveraendert.
const cands = out.slice(0, 40);
for (const r of cands.slice(0, 15)) {
  const isoPath = r.label;
  let a, b;
  try { a = euFsm.readFile(isoPath); b = frFsm.readFile(isoPath); } catch (e) { continue; }
  const s = r.start * 32, l = r.len * 32;
  let d = 0;
  for (let i = 0; i < Math.min(l, a.length - s, b.length - s); i++) if (a[s + i] !== b[s + i]) d++;
  console.log(`EU↔FR-Diff in ${isoPath}@t${r.start} len=${r.len} tiles: ${d} B`);
}
