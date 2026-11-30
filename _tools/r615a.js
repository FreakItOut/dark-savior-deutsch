// r615a.js - WRAM-L des Buch-States als 4bpp-Flaeche rendern (Bereich 0x2D0000..0x2E0000)
const fs = require('fs');
const zlib = require('zlib');
const wl = fs.readFileSync('_work/buch1_wraml.bin'); // Basis 0x00200000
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
function render(tag, ramBase, width, rows) {
  const off = ramBase - 0x200000;
  pngGray('_work/wl_' + tag + '.png', width, rows, (x, y) => {
    const byte = wl[off + y * (width / 2) + (x >> 1)];
    const v = (x & 1) ? (byte & 15) : (byte >> 4);
    return v * 17;
  });
}
render('2d0000_256', 0x2d0000, 256, 300);
render('2d0000_512', 0x2d0000, 512, 200);
render('2d9000_256', 0x2d9000, 256, 300);
render('2d9000_512', 0x2d9000, 512, 200);
render('2e0000_512', 0x2e0000, 512, 200);
