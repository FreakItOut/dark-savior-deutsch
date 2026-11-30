// r503a.js — Item-Datensatz als Bitmap interpretieren (1bpp/4bpp)
const fs = require('fs');
const zlib = require('zlib');
const { makeFsm } = require('./iso_fs.js');
const F = makeFsm(fs.readFileSync('Original_CD/Dark Savior (Europe) (Track 1).bin'));
const d = F.readFile('D_SAVIOR/PROGRAM.004');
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
const rec = 0x1b9ba;
const size = d.readUInt16BE(rec);
console.log('Datensatz @0x' + rec.toString(16) + ': Laenge 0x' + size.toString(16) + ' (' + size + ')');
const dataStart = rec + 2;
for (const [tag, bpp, width] of [['1bpp', 1, 128], ['1bpp', 1, 64], ['4bpp', 4, 128], ['4bpp', 4, 64]]) {
  const bytesPerRow = Math.ceil(width * bpp / 8);
  const rows = Math.floor(size / bytesPerRow);
  pngGray('_work/rec_' + tag + '_' + width + '.png', width, rows, (x, y) => {
    const base = dataStart + y * bytesPerRow;
    if (bpp === 1) {
      const byte = d[base + (x >> 3)];
      return ((byte >> (7 - (x & 7))) & 1) ? 255 : 0;
    }
    const byte = d[base + (x >> 1)];
    return ((x & 1) ? (byte & 15) : (byte >> 4)) * 17;
  });
}
