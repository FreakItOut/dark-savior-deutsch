// render_atlascand.js - Rendert die Top-Kandidaten aus font_scan2 als BMP (Maskendesign)
// 0 (huepfte Farbe) = weiss, andere = schwarz. Zwei Layouts: r8 (row-major 8x8), c8 (column-major).
// CLI: node _tools/render_atlascand.js [N]  (N erste candidates, default 6)
const fs = require('fs');
const path = require('path');
const { makeFsm } = require('./iso_fs');
const ROOT = path.resolve(__dirname, '..');
const euBin = fs.readFileSync(path.join(ROOT, 'Original_CD', 'Dark Savior (Europe) (Track 1).bin'));
const frBin = fs.readFileSync(path.join(ROOT, '_work', 'fr_track1.bin'));
const euFsm = makeFsm(euBin), frFsm = makeFsm(frBin);
const OUT = path.join(ROOT, '_work', 'tileview', 'atlas');
fs.mkdirSync(OUT, { recursive: true });

const cands = JSON.parse(fs.readFileSync(path.join(ROOT, '_work', 'font_candidates2.json'), 'utf8'));
const N = parseInt(process.argv[2] || '6', 10);

function decodeTile(buf, off, layout) {
  const px = new Uint8Array(64);
  if (layout === 'r8') {
    for (let y = 0; y < 8; y++) for (let xp = 0; xp < 4; xp++) {
      const b = buf[off + y * 4 + xp];
      px[y * 8 + xp * 2] = (b >> 4) & 0xF;
      px[y * 8 + xp * 2 + 1] = b & 0xF;
    }
  } else { // c8
    for (let col = 0; col < 8; col++) for (let rp = 0; rp < 4; rp++) {
      const b = buf[off + col * 4 + rp];
      px[(rp * 2) * 8 + col] = (b >> 4) & 0xF;
      px[(rp * 2 + 1) * 8 + col] = b & 0xF;
    }
  }
  return px;
}
function bmpMask(px, w, h, file) {
  const rowSize = Math.ceil(w / 4) * 4;
  const dataSize = rowSize * h;
  const buf = Buffer.alloc(54 + 4 + dataSize);       // 2 Farben (0/1)
  buf.write('BM', 0);
  buf.writeUInt32LE(54 + 4 + dataSize, 2);
  buf.writeUInt32LE(0, 6);
  buf.writeUInt32LE(4 + 54, 10);
  buf.writeUInt32LE(40, 14);
  buf.writeInt32LE(w, 18); buf.writeInt32LE(-h, 22);
  buf.writeUInt16LE(1, 26); buf.writeUInt16LE(1, 28);
  buf.writeUInt32LE(0, 30); buf.writeUInt32LE(dataSize, 34);
  buf.writeInt32LE(3780, 38); buf.writeInt32LE(3780, 42);
  buf.writeUInt32LE(2, 46); buf.writeUInt32LE(2, 50);
  buf.writeUInt8(255, 54 + 0); buf.writeUInt8(255, 54 + 1); buf.writeUInt8(255, 54 + 2); buf.writeUInt8(0, 54 + 3);
  buf.writeUInt8(0, 54 + 4);   buf.writeUInt8(0, 54 + 5);   buf.writeUInt8(0, 54 + 6);   buf.writeUInt8(0, 54 + 7);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    buf.writeUInt8(px[y * w + x] === 0 ? 0 : 1, 54 + 4 + y * rowSize + x);
  }
  fs.writeFileSync(file, buf);
}

const tilesPerRow = 32;
const rows = 8;                 // 8*32 = 256 tiles je Bitmap
for (const r of cands.slice(0, N)) {
  const buf = euFsm.readFile(r.label);
  const s = r.start * 32;
  const nT = Math.min(rows * tilesPerRow, r.len);
  for (const layout of ['r8', 'c8']) {
    const px = Buffer.alloc(tilesPerRow * 8 * rows * 8, 0);
    for (let t = 0; t < nT; t++) {
      const tile = decodeTile(buf, s + t * 32, layout);
      const tx = (t % tilesPerRow) * 8, ty = Math.floor(t / tilesPerRow) * 8;
      for (let row = 0; row < 8; row++) for (let col = 0; col < 8; col++) {
        px[(ty + row) * tilesPerRow * 8 + (tx + col)] = tile[row * 8 + col];
      }
    }
    const tag = r.label.replace(/[\\/]/g, '_') + '_t' + r.start;
    const f = path.join(OUT, tag + '_' + layout + '_mask.bmp');
    bmpMask(px, tilesPerRow * 8, rows * 8, f);
    console.log(`${r.label}@t${r.start} ${layout} → ${f} (${tilesPerRow * 8}x${rows * 8})`);
  }
}
console.log('\nIm Windows-Explorer anschauen: erste schwarz/weiss mønster die lesbare Zeichen/Stift zeigen.');
