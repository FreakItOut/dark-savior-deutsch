// slantscan.js — Findet die ITALIC-Fontbank: Runs von Tiles mit konsistentem Slant-Signatur
// 16x16-Zellen (4bpp, 128 B): centroidX(top 8 rows) - centroidX(bottom 8 rows) > 0 = italic (top rechts)
// Beide Tile-Orders getestet: [tl,tr,bl,br] und [tl,bl,tr,br]
const fs = require('fs');
const path = require('path');
const { makeFsm } = require('./iso_fs');
const ROOT = path.resolve(__dirname, '..');
const eu = makeFsm(fs.readFileSync(path.join(ROOT, 'Original_CD', 'Dark Savior (Europe) (Track 1).bin')));

// alle D_SAVIOR/PROGRAM.* Files + 0BOOT
const dsEntry = eu.readDir(20).find(e => e.name.toUpperCase() === 'D_SAVIOR');
const files = eu.readDir(dsEntry.extent).filter(e => !e.dir && e.size > 20000).map(e => 'D_SAVIOR/' + e.name);
files.push('0BOOT.BIN');

function cellBitmap(b, off, order) { // order 0 = tl,tr,bl,br; 1 = tl,bl,tr,br
  const bm = [];
  for (let y = 0; y < 16; y++) {
    const row = [];
    const yy = y % 8;
    let t0, t1;
    if (y < 8) { t0 = order === 0 ? 0 : 0; t1 = order === 0 ? 1 : 2; }
    else { t0 = order === 0 ? 2 : 1; t1 = order === 0 ? 3 : 3; }
    for (const dt of [t0, t1]) {
      const o = off + dt * 32 + yy * 4;
      for (let k = 0; k < 4; k++) { const v = b[o + k]; row.push((v >> 4) ? 1 : 0, (v & 15) ? 1 : 0); }
    }
    bm.push(row);
  }
  return bm;
}
function centroid(bm, y0, y1) {
  let sx = 0, n = 0;
  for (let y = y0; y < y1; y++) for (let x = 0; x < 16; x++) if (bm[y][x]) { sx += x; n++; }
  return n >= 6 ? sx / n : null;
}
function analyze(b, off, order) {
  const bm = cellBitmap(b, off, order);
  let ink = 0; for (const r of bm) for (const v of r) ink += v;
  if (ink < 20 || ink > 130) return null;
  const cT = centroid(bm, 0, 8), cB = centroid(bm, 8, 16);
  if (cT === null || cB === null) return null;
  return { ink, slant: cT - cB };
}

console.log('Slant-Runs (>=14 Zellen, |slant| konsistent):');
for (const FILE of files) {
  let b;
  try { b = eu.readFile(FILE); } catch (e) { continue; }
  const n = Math.floor(b.length / 128);
  for (const order of [0, 1]) {
    const vals = [];
    for (let c = 0; c < n; c++) {
      const a = analyze(b, c * 128, order);
      vals.push(a);
    }
    // Runs: 14+ Zellen mit ink ok UND slant > +0.8 (italic) — mit Toleranz-Gaps von 1
    let st = -1, gap = 0, pos = 0, neg = 0;
    for (let c = 0; c <= n; c++) {
      const a = c < n ? vals[c] : null;
      const ok = a && Math.abs(a.slant) > 0.8;
      if (ok) {
        if (st < 0) { st = c; pos = 0; neg = 0; }
        if (a.slant > 0) pos++; else neg++;
        gap = 0;
      } else if (st >= 0) {
        gap++;
        if (gap > 2 || c === n) {
          const len = c - gap - st;
          if (len >= 14 && (pos >= 12 || neg >= 12)) {
            console.log('  ' + FILE + ' order' + order + ' run @byte ' + (st * 128) + ' len=' + (len * 128) + ' B (' + len + ' Zellen, pos=' + pos + ' neg=' + neg + ')');
          }
          st = -1; gap = 0;
        }
      }
    }
  }
}
console.log('fertig');
