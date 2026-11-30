// r632a.js - WRAM-L spaltenweise (VDP1-Framebuffer: index = x*H + y) rendern -> Text lesbar?
const fs = require('fs');
const zlib = require('zlib');
const A = fs.readFileSync('_work/buch1_wraml.bin');
const B = fs.readFileSync('_work/buch2_wraml.bin');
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
const from = 0x2d4000 - 0x200000;
// Spalten-major: pixeladresse = x*H + y  (4bpp -> /2)
for (const [tag, D] of [['A', A], ['B', B]]) {
  for (const [w, h] of [[320, 224], [320, 256], [256, 224], [256, 256]]) {
    pngGray('_work/wlc_' + tag + '_' + w + 'x' + h + '.png', w, h, (x, y) => {
      const idx = x * h + y;
      const byte = D[from + (idx >> 1)];
      const v = (idx & 1) ? (byte & 15) : (byte >> 4);
      return v * 17;
    });
  }
}
