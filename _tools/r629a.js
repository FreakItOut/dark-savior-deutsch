// r629a.js - Die beiden 1bpp-Schriften (8x15 @0x15C3A, 8x12 @0x15774) rendern
const fs = require('fs');
const zlib = require('zlib');
const eu = fs.readFileSync('_work/PROGRAM004.bin');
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
// 1bpp glyphs: h Zeilen, 1 Byte je Zeile
function fontStrip(path, from, h, count, cols, scale) {
  const cw = 8 * scale + 2, ch = h * scale + 2;
  pngGray(path, cols * cw, Math.ceil(count / cols) * ch, (x, y) => {
    const cx = Math.floor(x / cw), cy = Math.floor(y / ch), g = cy * cols + cx;
    if (g >= count) return 0;
    const lx = Math.floor((x % cw) / scale), ly = Math.floor((y % ch) / scale);
    if (lx >= 8 || ly >= h) return 45;
    const byte = eu[from + g * h + ly];
    return ((byte >> (7 - (lx & 7))) & 1) ? 255 : 0;
  });
}
fontStrip('_work/font8x15.png', 0x15c3a, 15, 240, 32, 3);
fontStrip('_work/font8x12.png', 0x15774, 12, 240, 32, 3);
