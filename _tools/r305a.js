// r305a.js — 514: 18-Byte-Records an 0xF6F als Glyphen rendern (mehrere Varianten)
const fs = require('fs');
const zlib = require('zlib');
const { makeFsm } = require('./iso_fs.js');
const EU = makeFsm(fs.readFileSync('Original_CD/Dark Savior (Europe) (Track 1).bin'));
const d = EU.readFile('D_SAVIOR/PROGRAM.514');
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
function render(path, start, count, wpx, hpx, lsb, scale) {
  const gb = Math.ceil(wpx * hpx / 8);
  const cols = 8, rows = Math.ceil(count / cols);
  pngGray(path, cols * (wpx + 1) * scale, rows * (hpx + 1) * scale, (x, y) => {
    const gx = Math.floor(x / ((wpx + 1) * scale)), gy = Math.floor(y / ((hpx + 1) * scale));
    const idx = gy * cols + gx;
    if (idx >= count) return 0;
    const lx = Math.floor((x % ((wpx + 1) * scale)) / scale), ly = Math.floor((y % ((hpx + 1) * scale)) / scale);
    if (lx >= wpx || ly >= hpx) return 0;
    const bit = ly * wpx + lx;
    const b = d[start + idx * gb + (bit >> 3)];
    const v = lsb ? ((b >> (bit & 7)) & 1) : ((b >> (7 - (bit & 7))) & 1);
    return v ? 255 : 0;
  });
}
render('_work/g514_f6f_12x12_msb.png', 0xf6f, 16, 12, 12, false, 5);
render('_work/g514_f6f_12x12_lsb.png', 0xf6f, 16, 12, 12, true, 5);
render('_work/g514_f6f_08x16_msb.png', 0xf6f, 16, 8, 16, false, 6);
render('_work/g514_f6f_16x12_msb.png', 0xf6f, 16, 16, 12, false, 4);
