// r499a.js — Niedrig-entropischer Teil 0x17B00..0x1AB00 ansehen
const fs = require('fs');
const zlib = require('zlib');
const { makeFsm } = require('./iso_fs.js');
const F = makeFsm(fs.readFileSync('Original_CD/Dark Savior (Europe) (Track 1).bin'));
const d = F.readFile('D_SAVIOR/PROGRAM.004');
const A = 0x17b00, B = 0x1ab00;
console.log('0x' + A.toString(16) + '..0x' + B.toString(16));
for (let p = A; p < A + 0x120; p += 16) {
  let h = '', s = '';
  for (let k = 0; k < 16; k++) { const v = d[p + k]; h += v.toString(16).padStart(2, '0') + ' '; s += v >= 32 && v < 127 ? String.fromCharCode(v) : '.'; }
  console.log('  0x' + p.toString(16) + '  ' + h + ' ' + s);
}
// Byte-Histogramm
const cnt = new Array(256).fill(0);
for (let p = A; p < B; p++) cnt[d[p]]++;
const top = [...cnt.map((v, i) => [i, v])].sort((x, y) => y[1] - x[1]).slice(0, 12);
console.log('\nHaeufigste Bytes: ' + top.map(([b, n]) => '0x' + b.toString(16) + ':' + n).join(' '));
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
pngGray('_work/buchdaten_1bpp.png', 512, 300, (x, y) => {
  const byte = d[A + y * 64 + (x >> 3)];
  return ((byte >> (7 - (x & 7))) & 1) ? 255 : 0;
});
pngGray('_work/buchdaten_4bpp.png', 512, 300, (x, y) => {
  const byte = d[A + y * 256 + (x >> 1)];
  const v = (x & 1) ? (byte & 15) : (byte >> 4);
  return v * 17;
});
