// r284a.js — 496-Tail als 12x12-1bpp-Glyphen rendern (PNG)
const fs = require('fs');
const zlib = require('zlib');
const { makeFsm } = require('./iso_fs.js');
const EU = makeFsm(fs.readFileSync('Original_CD/Dark Savior (Europe) (Track 1).bin'));
const d = EU.readFile('D_SAVIOR/PROGRAM.496');

function pngGray(path, w, h, get) {
  const raw = Buffer.alloc((w + 1) * h);
  for (let y = 0; y < h; y++) { raw[y * (w + 1)] = 0; for (let x = 0; x < w; x++) raw[y * (w + 1) + 1 + x] = get(x, y) & 255; }
  const idat = zlib.deflateSync(raw, { level: 9 });
  const tab = new Int32Array(256);
  for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) c = (c & 1) ? (0xEDB88320 ^ (c >>> 1)) : (c >>> 1); tab[n] = c; }
  const crc = buf => { let c = -1; for (let i = 0; i < buf.length; i++) c = tab[(c ^ buf[i]) & 255] ^ (c >>> 8); return (c ^ -1) >>> 0; };
  const chunk = (t, x) => { const l = Buffer.alloc(4); l.writeUInt32BE(x.length); const td = Buffer.concat([Buffer.from(t, 'latin1'), x]); const cb = Buffer.alloc(4); cb.writeUInt32BE(crc(td)); return Buffer.concat([l, td, cb]); };
  const ih = Buffer.alloc(13); ih.writeUInt32BE(w, 0); ih.writeUInt32BE(h, 4); ih[8] = 8; ih[9] = 0;
  fs.writeFileSync(path, Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', ih), chunk('IDAT', idat), chunk('IEND', Buffer.alloc(0))]));
  console.log(path + ' ' + w + 'x' + h);
}

// 12x12 1bpp = 18 Byte je Glyphe; 32 Glyphen pro Zeile
function renderGlyphs(path, start, count, glyphBytes, wpx, hpx) {
  const cols = 32;
  const scale = 3;
  const rows = Math.ceil(count / cols);
  pngGray(path, cols * (wpx + 2) * scale, rows * (hpx + 2) * scale, (x, y) => {
    const gx = Math.floor(x / ((wpx + 2) * scale)), gy = Math.floor(y / ((hpx + 2) * scale));
    const gi = gy * cols + gx;
    if (gi >= count) return 0;
    const px = x - gx * (wpx + 2) * scale, py = y - gy * (hpx + 2) * scale;
    const lx = Math.floor(px / scale) - 1, ly = Math.floor(py / scale) - 1;
    if (lx < 0 || ly < 0 || lx >= wpx || ly >= hpx) return 0;
    const bitIndex = ly * wpx + lx;
    const byte = d[start + gi * glyphBytes + (bitIndex >> 3)];
    return ((byte >> (7 - (bitIndex & 7))) & 1) ? 255 : 0;
  });
}
renderGlyphs('_work/g496_12x12.png', 0x2a000, 160, 18, 12, 12);
renderGlyphs('_work/g496_8x16.png', 0x2a000, 160, 16, 8, 16);
