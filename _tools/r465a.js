// r465a.js — PROGRAM.514/515 untersuchen: Schrift oder Seiten-Grafik?
const fs = require('fs');
const zlib = require('zlib');
const { makeFsm } = require('./iso_fs.js');
const F = makeFsm(fs.readFileSync('Original_CD/Dark Savior (Europe) (Track 1).bin'));
for (const n of ['PROGRAM.514', 'PROGRAM.515']) {
  const d = F.readFile('D_SAVIOR/' + n);
  const cnt = new Array(256).fill(0);
  for (const b of d) cnt[b]++;
  let H = 0;
  for (const c of cnt) if (c) { const p = c / d.length; H -= p * Math.log2(p); }
  let z = 0; for (const b of d) if (b === 0) z++;
  console.log(n + ': ' + d.length + ' B, H=' + H.toFixed(2) + ', Null=' + (100 * z / d.length).toFixed(1) + '%');
  let h = '', s = '';
  for (let p = 0; p < 48; p++) { h += d[p].toString(16).padStart(2, '0') + ' '; s += d[p] >= 32 && d[p] < 127 ? String.fromCharCode(d[p]) : '.'; }
  console.log('  Kopf: ' + h + s);
}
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
for (const [n, w] of [['PROGRAM.514', 4], ['PROGRAM.515', 2]]) {
  const d = F.readFile('D_SAVIOR/' + n);
  // 1bpp mit 8 Pixeln/Byte
  pngGray('_work/' + n.replace('.', '_') + '_1bpp.png', 512, 256, (x, y) => {
    const byte = d[y * 64 + (x >> 3)];
    return ((byte >> (7 - (x & 7))) & 1) ? 255 : 0;
  });
}
