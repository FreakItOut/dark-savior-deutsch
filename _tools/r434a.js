// r434a.js — 4bpp-Render mit Kontrastverstaerkung
const fs = require('fs');
const zlib = require('zlib');
const wl = fs.readFileSync('_work/buch2_wraml.bin');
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
const boost = (v) => v === 0 ? 0 : 255; // binaer
function render(path, from, width, rows, mode) {
  pngGray(path, width, rows, (x, y) => {
    const byte = wl[from + y * (width / 2) + (x >> 1)];
    const v = (x & 1) ? (byte & 15) : (byte >> 4);
    return mode === 'bin' ? boost(v) : Math.min(255, v * 30);
  });
}
for (const [tag, base] of [['2c', 0x2c0000], ['2d', 0x2d0000], ['2e', 0x2e0000], ['c0000', 0xc0000]]) {
  render('_work/b_' + tag + '_bin.png', base, 512, 256, 'bin');
  render('_work/b_' + tag + '_gray.png', base, 512, 256, 'gray');
}
