// tiles_variants16.js - 16x16-Tile-Dekodierung in zwei Varianten (column-major, row-major)
// Output: _work/tileview/variants/<PROGRAM>_16col.bmp / _16row.bmp
const fs = require('fs');
const path = require('path');
const { makeFsm } = require('./iso_fs');
const ROOT = path.resolve(__dirname, '..');
const euBin = fs.readFileSync(path.join(ROOT, 'Original_CD', 'Dark Savior (Europe) (Track 1).bin'));
const frBin = fs.readFileSync(path.join(ROOT, '_work', 'fr_track1.bin'));
const euFsm = makeFsm(euBin), frFsm = makeFsm(frBin);
const OUT = path.join(ROOT, '_work', 'tileview', 'variants');
fs.mkdirSync(OUT, { recursive: true });

const PAL16 = [];
for (let i = 0; i < 16; i++) PAL16.push([i * 16, i * 16, i * 16]);

// 16x16 Tile = 128 bytes, 4bpp
function decodeTile16(buf, off, variant) {
  const px = new Uint8Array(256);
  if (variant === 'col') {
    for (let col = 0; col < 16; col++) {
      for (let rp = 0; rp < 8; rp++) {
        const b = buf[off + col * 8 + rp];
        const hi = (b >> 4) & 0xF, lo = b & 0xF;
        px[col * 16 + rp * 2] = hi;
        px[col * 16 + rp * 2 + 1] = lo;
      }
    }
  } else { // row
    for (let y = 0; y < 16; y++) {
      for (let xp = 0; xp < 8; xp++) {
        const b = buf[off + y * 8 + xp];
        const hi = (b >> 4) & 0xF, lo = b & 0xF;
        px[y * 16 + xp * 2] = hi;
        px[y * 16 + xp * 2 + 1] = lo;
      }
    }
  }
  return px;
}

function render(buf, variant, tilesNeeded, tilesPerRow) {
  const rows = Math.ceil(tilesNeeded / tilesPerRow);
  const w = tilesPerRow * 16, h = rows * 16;
  const px = Buffer.alloc(w * h, 0);
  for (let t = 0; t < tilesNeeded; t++) {
    const off = t * 128;
    if (off + 128 > buf.length) break;
    const tile = decodeTile16(buf, off, variant);
    const tx = (t % tilesPerRow) * 16, ty = Math.floor(t / tilesPerRow) * 16;
    for (let row = 0; row < 16; row++) for (let col = 0; col < 16; col++) {
      px[(ty + row) * w + (tx + col)] = tile[row * 16 + col];
    }
  }
  return { px, w, h };
}

function bmpGray(px, w, h, file) {
  const rowSize = Math.ceil(w / 4) * 4;
  const dataSize = rowSize * h;
  const buf = Buffer.alloc(54 + 64 + dataSize);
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

const label = process.argv[2] || 'D_SAVIOR/PROGRAM.056';
const isoPath = label === '0BOOT.BIN' ? '0BOOT.BIN' : label;
const buf = euFsm.readFile(isoPath);
const tag = label.replace(/[\\/]/g, '_').replace(/\.BIN$/, '');
for (const variant of ['col', 'row']) {
  const { px, w, h } = render(buf, variant, 32, 4); // 32 tiles of 16x16 → 4 per row
  const f = path.join(OUT, tag + '_16' + variant + '.bmp');
  bmpGray(px, w, h, f);
  console.log(variant, '→', f, w + 'x' + h);
}
