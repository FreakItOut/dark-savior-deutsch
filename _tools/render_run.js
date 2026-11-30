// render_run.js - Rendert einen EIZIGEN Byte-Range als Tiles in mehreren Dekodern — zum Test.
// Nutz: node _tools/render_run.js <PROGRAM> <startHex> <len> [out-tag]
const fs = require('fs');
const path = require('path');
const { makeFsm } = require('./iso_fs');
const ROOT = path.resolve(__dirname, '..');
const euBin = fs.readFileSync(path.join(ROOT, 'Original_CD', 'Dark Savior (Europe) (Track 1).bin'));
const frBin = fs.readFileSync(path.join(ROOT, '_work', 'fr_track1.bin'));
const euFsm = makeFsm(euBin), frFsm = makeFsm(frBin);
const OUT = path.join(ROOT, '_work', 'tileview', 'runs');
fs.mkdirSync(OUT, { recursive: true });

const PAL16 = [];
for (let i = 0; i < 16; i++) PAL16.push([i * 16, i * 16, i * 16]);

function decodeTile(buf, off, variant) {
  const px = new Uint8Array(64);
  if (variant === 'r8') {       // row-major: 4 bytes per row
    for (let y = 0; y < 8; y++) for (let xp = 0; xp < 4; xp++) {
      const b = buf[off + y * 4 + xp];
      px[y * 8 + xp * 2] = (b >> 4) & 0xF;
      px[y * 8 + xp * 2 + 1] = b & 0xF;
    }
  } else if (variant === 'c8') { // column-major
    for (let col = 0; col < 8; col++) for (let rp = 0; rp < 4; rp++) {
      const b = buf[off + col * 4 + rp];
      px[(rp * 2) * 8 + col] = (b >> 4) & 0xF;
      px[(rp * 2 + 1) * 8 + col] = b & 0xF;
    }
  } else if (variant === 'r16') { // 16x16 tiles, 128 bytes, row-major
    for (let y = 0; y < 16; y++) for (let xp = 0; xp < 8; xp++) {
      const b = buf[off + y * 8 + xp];
      px[y * 16 + xp * 2] = (b >> 4) & 0xF;
      px[y * 16 + xp * 2 + 1] = b & 0xF;
    }
  } else if (variant === 'planarSn4') { // SNES-4bpp-Planar (8x8): byte[y] = bitplane0, byte[y+8]=bp1, ... 32 bytes = 4 planes * 8 bytes
    for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) {
      let v = 0;
      const bitMask = 7 - x;
      for (let p = 0; p < 4; p++) {
        const byte = buf[off + p * 8 + y];
        if ((byte >> bitMask) & 1) v |= (1 << p);
      }
      px[y * 8 + x] = v;
    }
  } else if (variant === 'planarSn2') { // SNES-2bpp-Planar (8x8): 16 bytes = 2 planes
    for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) {
      let v = 0;
      const bitMask = 7 - x;
      for (let p = 0; p < 2; p++) {
        const byte = buf[off + p * 8 + y];
        if ((byte >> bitMask) & 1) v |= (1 << p);
      }
      px[y * 8 + x] = v;
    }
  }
  return px;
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
function renderTileStream(buf, tileBytes, variant, tilesPerRow) {
  const n = Math.floor(buf.length / tileBytes);
  const rows = Math.ceil(n / tilesPerRow);
  const w = tilesPerRow * (variant === 'r16' ? 16 : 8);
  const tileH = variant === 'r16' ? 16 : 8;
  const h = rows * tileH;
  const px = Buffer.alloc(w * h, 0);
  for (let t = 0; t < n; t++) {
    const tile = decodeTile(buf, t * tileBytes, variant);
    const tx = (t % tilesPerRow) * (variant === 'r16' ? 16 : 8);
    const ty = Math.floor(t / tilesPerRow) * tileH;
    for (let row = 0; row < tileH; row++) for (let col = 0; col < (variant === 'r16' ? 16 : 8); col++) {
      px[(ty + row) * w + (tx + col)] = tile[row * (variant === 'r16' ? 16 : 8) + col];
    }
  }
  return { px, w, h };
}

const label = process.argv[2] || 'D_SAVIOR/PROGRAM.008';
const start = parseInt(process.argv[3] || '116192', 10);
const len = parseInt(process.argv[4] || '960', 10);
const tag = process.argv[5] || (label.replace(/[\\/]/g, '_').replace(/\.BIN$/, '') + '@' + start);
const isoPath = label === '0BOOT.BIN' ? '0BOOT.BIN' : label;
const eu = euFsm.readFile(isoPath), fr = frFsm.readFile(isoPath);
const euSlice = eu.slice(start, start + len);
const frSlice = fr.slice(start, start + len);
for (const variant of ['r8', 'c8', 'r16', 'planarSn4', 'planarSn2']) {
  const tileBytes = variant === 'r16' ? 128 : variant === 'planarSn4' ? 32 : variant === 'planarSn2' ? 16 : 32;
  const tilesPerRow = 32;
  for (const [ver, buf] of [['EU', euSlice], ['FR', frSlice]]) {
    const { px, w, h } = renderTileStream(buf, tileBytes, variant, tilesPerRow);
    bmpGray(px, w, h, path.join(OUT, `${tag}_${ver}_${variant}.bmp`));
    console.log(`${ver} ${variant} → ${tag}_${ver}_${variant}.bmp (${w}x${h})`);
  }
}
