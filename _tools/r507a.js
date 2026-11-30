// r507a.js — Grafikbereich als 4bpp-8x8-Kacheln rendern (Font-Atlas?)
const fs = require('fs');
const zlib = require('zlib');
const { makeFsm } = require('./iso_fs.js');
const F = makeFsm(fs.readFileSync('Original_CD/Dark Savior (Europe) (Track 1).bin'));
const d = F.readFile('D_SAVIOR/PROGRAM.004');
function pngGray(path, w, h, get) {
  const raw = Buffer.alloc((w + 1) * h);
  for (let y = 0; y < h; y++) { raw[y * (w + 1)] = 0; for (let x = 0; x < w; x++) raw[y * (w + 1) + 1 + x] = get(x, y) & 255; }
  const idat = zlib.deflateSync(raw, { level: 9 });
  const tab = new Int32Array(256);
  for (let i = 0; i < 256; i++) { let c = i; for (let k = 0; k < 8; k++) c = (c & 1) ? (0xEDB88320 ^ (c >>> 1)) : (c >>> 1); tab[i] = c; }
  const crc = (buf) => { let c = -1; for (let i = 0; i < buf.length; i++) c = tab[(c ^ buf[i]) & 255] ^ (c >>> 8); return (c ^ -1) >>> 0; };
  const chunk = (t, x) => { const l = Buffer.alloc(4); l.writeUInt32BE(x.length); const td = Buffer.concat([Buffer.from(t, 'latin1'), x]); const cb = Buffer.alloc(4); cb.writeUInt32BE(crc(td)); return Buffer.concat([l, td, cb]); };
  const ih = Buffer.alloc(13); ih.writeUInt32BE(w, 0); ih.writeUInt32BE(h, 4); ih[8] = 8; ih[9] = 0;
  fs.writeFileSync(path, Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', ih), chunk('IDAT', idat), chunk('IEND', Buffer.alloc(0))]));
  console.log(path);
}
// 4bpp 8x8 Kacheln, 32 Byte je Kachel, tilesPerRow Kacheln je Zeile, 1 px Abstand
function renderTiles(path, from, bytes, tilesPerRow, scale) {
  const tiles = Math.floor(bytes / 32);
  const rows = Math.ceil(tiles / tilesPerRow);
  const cw = 8 * scale + 1, ch = 8 * scale + 1;
  pngGray(path, tilesPerRow * cw, rows * ch, (x, y) => {
    const tx = Math.floor(x / cw), ty = Math.floor(y / ch);
    const t = ty * tilesPerRow + tx;
    if (t >= tiles) return 0;
    const lx = Math.floor((x % cw) / scale), ly = Math.floor((y % ch) / scale);
    if (lx >= 8 || ly >= 8) return 60;
    const byte = d[from + t * 32 + ly * 4 + (lx >> 1)];
    const v = (lx & 1) ? (byte & 15) : (byte >> 4);
    return v * 17;
  });
}
renderTiles('_work/tiles_17b50.png', 0x17b50, 0x1b900 - 0x17b50, 24, 3);
renderTiles('_work/tiles_16300.png', 0x16300, 0x17b00 - 0x16300, 24, 3);
