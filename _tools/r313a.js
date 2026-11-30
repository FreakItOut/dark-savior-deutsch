// r313a.js — Font-Deskriptoren bei 0x2A7700 ansehen und Glyphen rendern
const fs = require('fs');
const zlib = require('zlib');
const R = require('./ram_ss5.js');
console.log('RAM 0x2A7700..0x2A77E0:');
for (let p = 0x2A7700; p < 0x2A77E0; p += 16) {
  let hex = '', asc = '';
  for (let k = 0; k < 16; k++) { const b = R.ram8(p + k); hex += b.toString(16).padStart(2, '0') + ' '; asc += (b >= 32 && b < 127) ? String.fromCharCode(b) : '.'; }
  console.log('  0x' + p.toString(16) + '  ' + hex + ' ' + asc);
}
console.log('\nals u16 BE:');
for (let p = 0x2A7700; p < 0x2A77E0; p += 32) {
  const row = [];
  for (let k = 0; k < 16; k++) row.push(R.ram16(p + k * 2).toString(16).padStart(4, '0'));
  console.log('  0x' + p.toString(16) + '  ' + row.join(' '));
}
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
  console.log(path);
}
// Glyphen 0x20..0x7F aus Font @data mit w×h 1bpp rendern
function renderFont(path, data, w, h, first, codes, scale) {
  const cols = codes.length, gb = Math.ceil(w * h / 8);
  pngGray(path, cols * (w + 2) * scale, (h + 2) * scale, (x, y) => {
    const idx = Math.floor(x / ((w + 2) * scale));
    if (idx >= codes.length) return 0;
    const lx = Math.floor((x % ((w + 2) * scale)) / scale) - 1, ly = Math.floor(y / scale) - 1;
    if (lx < 0 || ly < 0 || lx >= w || ly >= h) return 40;
    const bit = ly * w + lx;
    const off = data + (codes[idx] - first) * gb + (bit >> 3);
    const b = R.ram8(off);
    return ((b >> (7 - (bit & 7))) & 1) ? 255 : 0;
  });
}
const codes = [0x41, 0x42, 0x43, 0x44, 0x45, 0x5b, 0x5c, 0x5d, 0x5e, 0x5f, 0x60, 0x7b, 0x7c, 0x7d, 0x7e];
renderFont('_work/font_8x12.png', 0x2a7774, 8, 12, 0x21, codes, 6);
renderFont('_work/font_8x15.png', 0x2a7c3a, 8, 15, 0x21, codes, 6);
