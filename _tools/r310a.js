// r310a.js — Stage-Datei: FR-Diff-Bereich als 4bpp-Tiles rendern (EU vs FR)
const fs = require('fs');
const zlib = require('zlib');
const { makeFsm } = require('./iso_fs.js');
const EU = makeFsm(fs.readFileSync('Original_CD/Dark Savior (Europe) (Track 1).bin'));
const FR = makeFsm(fs.readFileSync('_work/fr_track1.bin'));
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
// 4bpp 8x8 = 32 Byte je Tile, 16 Tiles/Zeile
function renderTiles(path, d, start, tiles, scale) {
  const cols = 16, rows = Math.ceil(tiles / cols);
  pngGray(path, cols * 10 * scale, rows * 10 * scale, (x, y) => {
    const t = Math.floor(y / (10 * scale)) * cols + Math.floor(x / (10 * scale));
    if (t >= tiles) return 0;
    const lx = Math.floor((x % (10 * scale)) / scale), ly = Math.floor((y % (10 * scale)) / scale);
    if (lx >= 8 || ly >= 8) return 30;
    const byte = d[start + t * 32 + ly * 4 + (lx >> 1)];
    return ((lx & 1) ? (byte & 15) : (byte >> 4)) * 17;
  });
}
const e = EU.readFile('D_SAVIOR/PROGRAM.008');
const f = FR.readFile('D_SAVIOR/PROGRAM.008');
// Diff-Grenzen finden
let first = -1, last = -1;
for (let i = 0; i < Math.min(e.length, f.length); i++) if (e[i] !== f[i]) { if (first < 0) first = i; last = i; }
console.log('PROGRAM.008 Diff: 0x' + first.toString(16) + '..0x' + last.toString(16));
renderTiles('_work/st008_eu.png', e, 0x1c580, 96, 3);
renderTiles('_work/st008_fr.png', f, 0x1c580, 96, 3);
