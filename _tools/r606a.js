// r606a.js - Text-Rekorde als 4bpp-Graustufen mit verschiedenen Breiten rendern
const fs = require('fs');
const zlib = require('zlib');
const eu = fs.readFileSync('_work/PROGRAM004.bin');
const BASE = 0x292000;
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
const rec = { 63: 0x1b9ba, 71: 0x1cefc, 75: 0x1d9be, 76: 0x1e06e, 78: 0x1e8fc };
for (const [id, off] of Object.entries(rec)) {
  const len = eu.readUInt16BE(off);
  const payload = len - 2;
  for (const width of [128, 192, 240, 256, 288, 320]) {
    const bpr = width / 2;
    const rows = Math.floor(payload / bpr);
    if (rows < 1) continue;
    pngGray('_work/rec' + id + '_4bpp_w' + width + '.png', width, rows * 2 + 4, (x, y) => {
      // jede 4bpp-Zeile doppelt (hoeher) fuer Sichtbarkeit
      const sy = Math.floor(y / 2);
      if (sy >= rows) return 30;
      const byte = eu[off + 2 + sy * bpr + (x >> 1)];
      const v = (x & 1) ? (byte & 15) : (byte >> 4);
      return v * 17;
    });
  }
}
