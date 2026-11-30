// r605a.js - Sprite-Rekorde (288 B = 3x3 Tiles 8x8) als 24x24 Kontaktabzug rendern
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
const T = 0x17a04;
const idxs = [];
for (let i = 0; i < 44; i++) idxs.push(i);
const scale = 3, cols = 11;
const cw = 24 * scale + 2, ch = 24 * scale + 2;
const recs = (x, y) => {
  const cx = Math.floor(x / cw), cy = Math.floor(y / ch);
  const si = cy * cols + cx;
  if (si >= idxs.length) return 0;
  const lx = Math.floor((x % cw) / scale), ly = Math.floor((y % ch) / scale);
  if (lx >= 24 || ly >= 24) return 40;
  const off = eu.readUInt32BE(T + idxs[si] * 4) - BASE;
  const tx = lx >> 3, ty = ly >> 3;
  const t = ty * 3 + tx;
  const byte = eu[off + t * 32 + (ly & 7) * 4 + ((lx & 7) >> 1)];
  const v = (lx & 1) ? (byte & 15) : (byte >> 4);
  // Palette: 0 schwarz, Reste hell
  return v ? 40 + v * 13 : 0;
};
pngGray('_work/spr_3x3.png', cols * cw, Math.ceil(idxs.length / cols) * ch, recs);
