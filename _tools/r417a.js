// r417a.js — Buchblock als Bitmap rendern (1bpp und 4bpp, verschiedene Breiten)
const fs = require('fs');
const zlib = require('zlib');
const { makeFsm } = require('./iso_fs.js');
const F = makeFsm(fs.readFileSync('Original_CD/Dark Savior (Europe) (Track 1).bin'));
const d = F.readFile('D_SAVIOR/PROGRAM.496');
function pngGray(path, w, h, get) {
  const raw = Buffer.alloc((w + 1) * h);
  for (let y = 0; y < h; y++) { raw[y * (w + 1)] = 0; for (let x = 0; x < w; x++) raw[y * (w + 1) + 1 + x] = get(x, y) & 255; }
  const idat = zlib.deflateSync(raw, { level: 9 });
  const tab = new Int32Array(256);
  for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) c = (c & 1) ? (0xEDB88320 ^ (c >>> 1)) : (c >>> 1); tab[n] = c; }
  const crc = (buf) => { let c = -1; for (let i = 0; i < buf.length; i++) c = tab[(c ^ buf[i]) & 255] ^ (c >>> 8); return (c ^ -1) >>> 0; };
  const chunk = (t, x) => { const l = Buffer.alloc(4); l.writeUInt32BE(x.length); const td = Buffer.concat([Buffer.from(t, 'latin1'), x]); const cb = Buffer.alloc(4); cb.writeUInt32BE(crc(td)); return Buffer.concat([l, td, cb]); };
  const ih = Buffer.alloc(13); ih.writeUInt32BE(w, 0); ih.writeUInt32BE(h, 4); ih[8] = 8; ih[9] = 0;
  fs.writeFileSync(path, Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', ih), chunk('IDAT', idat), chunk('IEND', Buffer.alloc(0))]));
  console.log(path);
}
const A = 0x2ae90, B = 0x308a0;
// 1bpp, Breite 8 Pixel pro Byte, 128 Byte je Zeile
function bmp1(path, lineBytes, scale) {
  const rows = Math.floor((B - A) / lineBytes);
  pngGray(path, lineBytes * 8 * scale, rows * scale, (x, y) => {
    const by = Math.floor(y / scale), bx = Math.floor(x / scale);
    const byte = d[A + by * lineBytes + (bx >> 3)];
    return ((byte >> (7 - (bx & 7))) & 1) ? 255 : 0;
  });
}
// 4bpp, 2 Pixel pro Byte
function bmp4(path, lineBytes, scale) {
  const rows = Math.floor((B - A) / lineBytes);
  pngGray(path, lineBytes * 2 * scale, rows * scale, (x, y) => {
    const by = Math.floor(y / scale), bx = Math.floor(x / scale);
    const byte = d[A + by * lineBytes + (bx >> 1)];
    const v = (bx & 1) ? (byte & 15) : (byte >> 4);
    return v * 17;
  });
}
bmp1('_work/blk1_64.png', 64, 2);
bmp1('_work/blk1_128.png', 128, 2);
bmp4('_work/blk4_128.png', 128, 2);
bmp4('_work/blk4_256.png', 256, 1);
