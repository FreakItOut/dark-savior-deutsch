// tiles_runs.js - Findet lange RUNS identischer Tiles ueber mehrere Dateien hinweg
// und rendert die laengsten als BMP (EU-Disc).
const fs = require('fs');
const path = require('path');
const { makeFsm } = require('./iso_fs');
const ROOT = path.resolve(__dirname, '..');
const euBin = fs.readFileSync(path.join(ROOT, 'Original_CD', 'Dark Savior (Europe) (Track 1).bin'));
const frBin = fs.readFileSync(path.join(ROOT, '_work', 'fr_track1.bin'));
const euFsm = makeFsm(euBin), frFsm = makeFsm(frBin);

// Kandidaten: Dateien mit vielen identischen Tiles (sidel = "scene" Plexusstaemme)
const sectorDiff = JSON.parse(fs.readFileSync(path.join(ROOT, '_work', 'sector_diff.json'), 'utf8'));
const allFiles = Object.entries(sectorDiff.map).filter(([k]) => k.startsWith('D_SAVIOR'))
  .map(([k]) => k);
// Cache file buffers
const bufCache = new Map();
function getBuf(label) {
  if (!bufCache.has(label)) {
    let b = null;
    try { b = euFsm.readFile(label); } catch (e) {}
    bufCache.set(label, b || null);
  }
  return bufCache.get(label);
}
function tileSig(buf, t) { return buf ? buf.slice(t * 32, t * 32 + 32).toString('hex') : null; }

// Hash-Map sig -> [{file,t}]
const sigMap = new Map();
for (const label of allFiles) {
  let b = getBuf(label);
  if (!b || b.length < 4096) continue;
  const nT = Math.floor(b.length / 32);
  for (let t = 0; t < nT; t += 4) { // sparsam scannen
    const s = tileSig(b, t);
    if (!s || /^[f0]+$/.test(s) || /^0+$/.test(s)) continue;
    if (!sigMap.has(s)) sigMap.set(s, []);
    sigMap.get(s).push({ label, t });
  }
}

// Runs: fuer jede sig mit >=2 Datei-Vorkommen, jede fortgefh Skillnehmens-Basis (wieder solange
// die Nachbarschafts-Tiles in beiden Dateien identisch sind) vorwdrts suchen.
const runs = [];
const files = [...new Set(allFiles)];
for (const [sig, occ] of sigMap.entries()) {
  if (occ.length < 2) continue;
  // Nur eine Basiskombination pro sig pruefen
  for (let i = 0; i < occ.length; i++) {
    const A = occ[i];
    for (let j = i + 1; j < occ.length; j++) {
      const B = occ[j];
      if (A.label === B.label) continue;
      const bufA = getBuf(A.label), bufB = getBuf(B.label);
      if (!bufA || !bufB) continue;
      const nTA = Math.floor(bufA.length / 32), nTB = Math.floor(bufB.length / 32);
      let len = 0;
      while ((A.t + len < nTA) && (B.t + len < nTB) && tileSig(bufA, A.t + len) === tileSig(bufB, B.t + len)) len++;
      // auch rueckwaerts
      let pre = 0;
      while ((A.t - pre > 0) && (B.t - pre > 0) && tileSig(bufA, A.t - pre - 1) === tileSig(bufB, B.t - pre - 1)) pre++;
      const total = len + pre;
      if (total >= 24) {
        runs.push({ total, A: { label: A.label, t: A.t - pre }, B: { label: B.label, t: B.t - pre } });
      }
      break;
    }
  }
}
runs.sort((x, y) => y.total - x.total);
console.log('Runs (identische Tiles >=24) gefunden:', runs.length);
for (const r of runs.slice(0, 10)) {
  console.log(`  len=${r.total}tiles @${r.A.label}@t${r.A.t} == @${r.B.label}@t${r.B.t}`);
}
// Groessten Run als BMP speichern
if (runs.length) {
  const r = runs[0];
  const buf = getBuf(r.A.label);
  const t0 = r.A.t;
  const tiles = r.total;
  const perRow = 32;
  const rows = Math.ceil(tiles / perRow);
  const w = perRow * 8, h = rows * 8;
  const px = Buffer.alloc(w * h, 0);
  for (let t = 0; t < tiles; t++) {
    const off = (t0 + t) * 32;
    for (let col = 0; col < 8; col++) for (let rp = 0; rp < 4; rp++) {
      const b = buf[off + col * 4 + rp];
      const up = (b >> 4) & 0xF, lo = b & 0xF;
      const tx = (t % perRow) * 8 + col; const ty = Math.floor(t / perRow) * 8 + rp * 2;
      px[ty * w + tx] = up; px[(ty + 1) * w + tx] = lo;
    }
  }
  const rowSize = Math.ceil(w / 4) * 4;
  const dataSize = rowSize * h;
  const bmp = Buffer.alloc(54 + 64 + dataSize);
  bmp.write('BM', 0);
  bmp.writeUInt32LE(54 + 64 + dataSize, 2);
  bmp.writeUInt32LE(0, 6);
  bmp.writeUInt32LE(64 + 54, 10);
  bmp.writeUInt32LE(40, 14);
  bmp.writeInt32LE(w, 18); bmp.writeInt32LE(-h, 22);
  bmp.writeUInt16LE(1, 26); bmp.writeUInt16LE(8, 28);
  bmp.writeUInt32LE(0, 30); bmp.writeUInt32LE(dataSize, 34);
  bmp.writeInt32LE(3780, 38); bmp.writeInt32LE(3780, 42);
  bmp.writeUInt32LE(16, 46); bmp.writeUInt32LE(2, 50);
  for (let i = 0; i < 16; i++) {
    const v = i * 16;
    bmp.writeUInt8(v, 54 + i * 4 + 0); bmp.writeUInt8(v, 54 + i * 4 + 1); bmp.writeUInt8(v, 54 + i * 4 + 2); bmp.writeUInt8(0, 54 + i * 4 + 3);
  }
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) bmp.writeUInt8(px[y * w + x] & 0xF, 54 + 64 + y * rowSize + x);
  const out = path.join(ROOT, '_work', 'tileview', 'BMP', 'BIGRUN_' + r.A.label.replace(/[\\/]/g, '_') + '_t' + t0 + '.bmp');
  fs.writeFileSync(out, bmp);
  console.log('BMP gespeichert:', out, '(', w + 'x' + h, 'px,', tiles, 'Tiles )');
}
