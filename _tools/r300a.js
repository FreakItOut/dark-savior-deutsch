// r300a.js — PROGRAM.514: Struktur und Glyphen untersuchen
const fs = require('fs');
const zlib = require('zlib');
const { makeFsm } = require('./iso_fs.js');
const EU = makeFsm(fs.readFileSync('Original_CD/Dark Savior (Europe) (Track 1).bin'));
const d = EU.readFile('D_SAVIOR/PROGRAM.514');
console.log('514: ' + d.length + ' B');
function dump(lo, hi, tag) {
  console.log('\n=== ' + tag + ' 0x' + lo.toString(16) + '..0x' + hi.toString(16));
  for (let p = lo; p < hi; p += 16) {
    const r = d.slice(p, p + 16);
    console.log('  ' + p.toString(16).padStart(5, '0') + '  ' + [...r].map(x => x.toString(16).padStart(2, '0')).join(' ') + '  ' + [...r].map(x => (x >= 32 && x < 127) ? String.fromCharCode(x) : '.').join(''));
  }
}
dump(0x00, 0x110, 'Kopf');
dump(0xf60, 0x1020, 'Glyphen?');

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
  console.log(path + ' ' + w + 'x' + h);
}
// 12x12 1bpp Glyphen ab 0xF81
const start = 0xf81, n = 48, gb = 18;
pngGray('_work/g514_12x12.png', 12 * 8 * 4, 12 * 6 * 4, (x, y) => {
  const gi = Math.floor(y / 48), gx = Math.floor(x / 48);
  const idx = gi * 8 + gx;
  if (idx >= n) return 0;
  const lx = (x % 48) >> 2, ly = (y % 48) >> 2;
  if (lx === 0 || ly === 0 || lx > 12 || ly > 12) return 40;
  const bit = (ly - 1) * 12 + (lx - 1);
  const b = d[start + idx * gb + (bit >> 3)];
  return ((b >> (7 - (bit & 7))) & 1) ? 255 : 0;
});
