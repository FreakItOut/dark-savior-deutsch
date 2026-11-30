// r747a.js — Ressourcen in PROGRAM.514/515 als 12x12-Kacheln rendern
const fs = require('fs');
const zlib = require('zlib');
function pngGray(path, w, h, get) {
  const raw = Buffer.alloc((w + 1) * h);
  for (let y = 0; y < h; y++) { raw[y * (w + 1)] = 0; for (let x = 0; x < w; x++) raw[y * (w + 1) + 1 + x] = get(x, y) & 255; }
  const idat = zlib.deflateSync(raw, { level: 9 });
  const tab = new Int32Array(256);
  for (let i = 0; i < 256; i++) { let c = i; for (let k = 0; k < 8; k++) c = (c & 1) ? (0xEDB88320 ^ (c >>> 1)) : (c >>> 1); tab[i] = c; }
  const crc = (b) => { let c = -1; for (let i = 0; i < b.length; i++) c = tab[(c ^ b[i]) & 255] ^ (c >>> 8); return (c ^ -1) >>> 0; };
  const chunk = (t, x) => { const l = Buffer.alloc(4); l.writeUInt32BE(x.length); const td = Buffer.concat([Buffer.from(t, 'latin1'), x]); const cb = Buffer.alloc(4); cb.writeUInt32BE(crc(td)); return Buffer.concat([l, td, cb]); };
  const ih = Buffer.alloc(13); ih.writeUInt32BE(w, 0); ih.writeUInt32BE(h, 4); ih[8] = 8; ih[9] = 0;
  fs.writeFileSync(path, Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', ih), chunk('IDAT', idat), chunk('IEND', Buffer.alloc(0))]));
}
function grid(path, buf, base, bytes, w, h, perRow, scale) {
  const gb = Math.ceil(w * h / 8);
  const tiles = Math.floor(bytes / gb);
  const cw = w * scale + 1, ch = h * scale + 1;
  pngGray(path, perRow * cw, Math.ceil(tiles / perRow) * ch, (x, y) => {
    const tx = Math.floor(x / cw), ty = Math.floor(y / ch), t = ty * perRow + tx;
    if (t >= tiles) return 0;
    const p = base + t * gb + Math.floor(y % ch / scale) * 0 + 0;
    const lx = Math.floor((x % cw) / scale), ly = Math.floor((y % ch) / scale);
    if (lx >= w || ly >= h) return 90;
    const bit = ly * w + lx;
    return ((buf[p + (bit >> 3)] >> (7 - (bit & 7))) & 1) ? 255 : 0;
  });
  console.log(path + ' tiles=' + tiles);
}
const a = fs.readFileSync('_work/PROGRAM514.bin');
const res = [0xAC, 0x83A, 0xDA6, 0x113C, 0x1B3E, 0x21CA, 0x29D2, 0x2F3A, 0x347E, 0x3B3E, 0x434E, 0x49C2, 0x506A, 0x5714, 0x6074, 0x682C, a.length];
for (let i = 0; i < 16; i++) {
  const from = res[i], to = res[i + 1];
  grid('_work/p514_res' + i.toString().padStart(2, '0') + '_12x12.png', a, from, to - from, 12, 12, 24, 3);
}
