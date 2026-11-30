// r754a.js — PROGRAM.506: 2bpp-Font-Kandidat um 0x22B00 rendern (EU + FR)
const fs = require('fs');
const zlib = require('zlib');
const { makeFsm } = require('./iso_fs.js');
const eu = fs.readFileSync('_work/PROGRAM506.bin');
const F = makeFsm(fs.readFileSync('_work/fr_track1.bin'));
const fr = F.readFile('D_SAVIOR/PROGRAM.506');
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
function grid(path, buf, base, w, h, bpp, perRow, scale, bytes) {
  const gb = Math.ceil(w * h * bpp / 8);
  const tiles = Math.floor(bytes / gb);
  const cw = w * scale + 1, ch = h * scale + 1;
  pngGray(path, perRow * cw, Math.ceil(tiles / perRow) * ch, (x, y) => {
    const tx = Math.floor(x / cw), ty = Math.floor(y / ch), t = ty * perRow + tx;
    if (t >= tiles) return 0;
    const lx = Math.floor((x % cw) / scale), ly = Math.floor((y % ch) / scale);
    if (lx >= w || ly >= h) return 90;
    const bit = (ly * w + lx) * bpp;
    const b = buf[base + t * gb + (bit >> 3)];
    const v = (b >> (8 - bpp - (bit & 7))) & ((1 << bpp) - 1);
    return v * (255 / ((1 << bpp) - 1));
  });
  console.log(path + ' tiles=' + tiles);
}
for (const [tag, buf] of [['eu', eu], ['fr', fr]]) {
  grid('_work/q506_' + tag + '_8x12_2bpp.png', buf, 0x22800, 8, 12, 2, 24, 5, 0x500);
  grid('_work/q506_' + tag + '_12x12_2bpp.png', buf, 0x22800, 12, 12, 2, 16, 5, 0x500);
  grid('_work/q506_' + tag + '_8x8_2bpp.png', buf, 0x22800, 8, 8, 2, 24, 6, 0x500);
  grid('_work/q506_' + tag + '_16x16_2bpp.png', buf, 0x22800, 16, 16, 2, 12, 4, 0x500);
  grid('_work/q506_' + tag + '_8x12_1bpp.png', buf, 0x22800, 8, 12, 1, 24, 5, 0x500);
}
