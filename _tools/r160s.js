// r160s.js — 507 als 8x8-4bpp-Tile-Sheet rendern
const fs = require('fs');
const zlib = require('zlib');
const { makeFsm } = require('./iso_fs.js');
const EU = makeFsm(fs.readFileSync('Original_CD/Dark Savior (Europe) (Track 1).bin'));
const b = EU.readFile('D_SAVIOR/PROGRAM.507');

let tab = null;
function crc32(buf) {
  if (!tab) { tab = new Int32Array(256); for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) c = (c & 1) ? (0xEDB88320 ^ (c >>> 1)) : (c >>> 1); tab[n] = c; } }
  let c = -1; for (let i = 0; i < buf.length; i++) c = tab[(c ^ buf[i]) & 255] ^ (c >>> 8); return c ^ -1;
}
function chunk(type, data) {
  const len = Buffer.alloc(4); len.writeUInt32BE(data.length);
  const td = Buffer.concat([Buffer.from(type, 'latin1'), data]);
  const crcBuf = Buffer.alloc(4); crcBuf.writeUInt32BE(crc32(td) >>> 0);
  return Buffer.concat([len, td, crcBuf]);
}
function pngGray(path, w, h, buf) {
  const raw = Buffer.alloc((w + 1) * h);
  for (let y = 0; y < h; y++) { raw[y * (w + 1)] = 0; buf.copy(raw, y * (w + 1) + 1, y * w, y * w + w); }
  const ihdr = Buffer.alloc(13); ihdr.writeUInt32BE(w, 0); ihdr.writeUInt32BE(h, 4); ihdr[8] = 8; ihdr[9] = 0;
  fs.writeFileSync(path, Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', ihdr), chunk('IDAT', zlib.deflateSync(raw, { level: 9 })), chunk('IEND', Buffer.alloc(0))]));
}
// 8x8 4bpp Tiles, 32 B je Tile
function sheet(path, start, nTiles, perRow, scale) {
  const cols = perRow, rows = Math.ceil(nTiles / perRow);
  const TW = 8 * scale, TH = 8 * scale;
  const W = cols * TW, H = rows * TH;
  const out = Buffer.alloc(W * H);
  for (let t = 0; t < nTiles; t++) {
    const base = start + t * 32;
    if (base + 32 > b.length) break;
    const cx = (t % cols) * TW, cy = Math.floor(t / cols) * TH;
    for (let py = 0; py < 8; py++) {
      for (let px = 0; px < 8; px++) {
        const byte = b[base + py * 4 + (px >> 1)];
        const nib = (px & 1) ? (byte & 15) : (byte >> 4);
        const v = nib * 17;
        for (let sy = 0; sy < scale; sy++) for (let sx = 0; sx < scale; sx++) out[(cy + py * scale + sy) * W + (cx + px * scale + sx)] = v;
      }
    }
  }
  pngGray(path, W, H, out);
  console.log(path + ': ' + W + 'x' + H + '  (' + nTiles + ' Tiles ab 0x' + start.toString(16) + ', ' + perRow + ' pro Zeile, x' + scale + ')');
}
sheet('_work/507_tiles_script.png', 0x1FC4, 0x6000 / 32, 64, 2);
sheet('_work/507_tiles_A.png', 0xA000, 0x6000 / 32, 64, 2);
sheet('_work/507_tiles_C.png', 0xC000, 0x8000 / 32, 64, 2);
