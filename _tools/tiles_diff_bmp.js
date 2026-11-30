// tiles_diff_bmp.js – Erzeugt fokussierte BMP-Previews nur für die FR-geänderten Regionen.
// Rows = 32 Tiles (256 px breit), FR- und EU-Darstellung nebeneinander, Diff-Maske als drittes Bild.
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
const OUT = path.join(ROOT, '_work', 'tileview', 'BMP');
fs.mkdirSync(OUT, { recursive: true });

const PAL16 = [];
for (let i = 0; i < 16; i++) PAL16.push([i * 16, i * 16, i * 16]);

function decodeTile(buf, off) {
  const out = new Uint8Array(64);
  for (let col = 0; col < 8; col++) {
    for (let rp = 0; rp < 4; rp++) {
      const b = buf[off + col * 4 + rp];
      out[col * 8 + rp * 2] = (b >> 4) & 0xF;
      out[col * 8 + rp * 2 + 1] = b & 0xF;
    }
  }
  return out;
}

function bmpGray(px, w, h, file) {
  const rowSize = Math.ceil(w / 4) * 4;
  const dataSize = rowSize * h;
  const buf = Buffer.alloc(54 + 16 * 4 + dataSize);
  buf.write('BM', 0);
  buf.writeUInt32LE(54 + 64 + dataSize, 2);
  buf.writeUInt32LE(0, 6);
  buf.writeUInt32LE(64 + 54, 10);
  buf.writeUInt32LE(40, 14);
  buf.writeInt32LE(w, 18); buf.writeInt32LE(-h, 22);
  buf.writeUInt16LE(1, 26); buf.writeUInt16LE(8, 28);
  buf.writeUInt32LE(0, 30); buf.writeUInt32LE(dataSize, 34);
  buf.writeInt32LE(3780, 38); buf.writeInt32LE(3780, 42);
  buf.writeUInt32LE(16, 46); buf.writeUInt32LE(2, 50);
  for (let i = 0; i < 16; i++) {
    const v = i * 16;
    buf.writeUInt8(v, 54 + i * 4 + 0); buf.writeUInt8(v, 54 + i * 4 + 1); buf.writeUInt8(v, 54 + i * 4 + 2); buf.writeUInt8(0, 54 + i * 4 + 3);
  }
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    buf.writeUInt8(px[y * w + x] & 0xF, 54 + 64 + y * rowSize + x);
  }
  fs.writeFileSync(file, buf);
}

function render(buf, tilesNeeded, label) {
  const tilesPerRow = 32;
  const rows = Math.ceil(tilesNeeded / tilesPerRow);
  const w = tilesPerRow * 8, h = rows * 8;
  const px = Buffer.alloc(w * h, 0);
  for (let t = 0; t < Math.min(tilesNeeded, Math.floor(buf.length / 32)); t++) {
    const tile = decodeTile(buf, t * 32);
    const tx = (t % tilesPerRow) * 8, ty = Math.floor(t / tilesPerRow) * 8;
    for (let col = 0; col < 8; col++) for (let row = 0; row < 8; row++) {
      px[(ty + row) * w + (tx + col)] = tile[row * 8 + col];
    }
  }
  return { px, w, h };
}

function changedBlocks(label) {
  const lbas = sectorDiff.map[label] || [];
  const isoPath = label;
  const a = euFsm.readFile(isoPath), b = frFsm.readFile(isoPath);
  const ext = extByName[isoPath] ?? 35;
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
  const blocks = [];
  let cur = [];
  for (const p of positions) {
    if (cur.length && p - cur[cur.length - 1] > 64) { blocks.push(cur); cur = []; }
    cur.push(p);
  }
  if (cur.length) blocks.push(cur);
  return { a, b, blocks };
}

const label = process.argv[2] || 'D_SAVIOR/PROGRAM.056';
const isoPath = label === '0BOOT.BIN' ? '0BOOT.BIN' : label;
const { a, b, blocks } = changedBlocks(isoPath);
const name = isoPath.replace(/[\\/]/g, '_').replace(/\.BIN$/, '');
const MAX_TILES = 160; // 5 rows * 32 tiles

console.log(isoPath, '→ blocks:', blocks.length);
for (let bi = 0; bi < blocks.length; bi++) {
  const s = Math.max(0, blocks[bi][0] - 32);
  const nT = Math.min(MAX_TILES, Math.floor((a.length - s) / 32));
  const euImg = render(a.slice(s), nT, label);
  const frImg = render(b.slice(s), nT, label);
  bmpGray(euImg.px, euImg.w, euImg.h, path.join(OUT, `${name}_b${bi}_EU.bmp`));
  bmpGray(frImg.px, frImg.w, frImg.h, path.join(OUT, `${name}_b${bi}_FR.bmp`));
  // Diff-Maske
  const mask = Buffer.alloc(nT * 32, 0);
  const bytesNeed = nT * 32;
  for (let i = 0; i < bytesNeed; i++) {
    const ai = a[s + i], fi = b[s + i];
    mask[i] = (ai !== fi && ai !== undefined && fi !== undefined) ? 15 : (ai ?? fi) & 0xF;
  }
  const m = render(mask, nT, label);
  bmpGray(m.px, m.w, m.h, path.join(OUT, `${name}_b${bi}_DIFF.bmp`));
  console.log(`  block#${bi} @${blocks[bi][0]} (${blocks[bi].length} B) → ${name}_b${bi}_EU/FR/DIFF.bmp`);
}
