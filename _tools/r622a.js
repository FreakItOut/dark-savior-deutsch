// r622a.js - WRAM-L Diff-Bereiche (State 006 vs 007) als Bild rendern
const fs = require('fs');
const zlib = require('zlib');
const a = fs.readFileSync('_work/buch1_wraml.bin');
const b = fs.readFileSync('_work/buch2_wraml.bin');
// Diff-Bereiche ermitteln
const runs = [];
let s = -1;
for (let i = 0; i < Math.min(a.length, b.length); i++) {
  if (a[i] !== b[i]) { if (s < 0) s = i; }
  else if (s >= 0) { runs.push([s, i]); s = -1; }
}
if (s >= 0) runs.push([s, a.length]);
console.log('WRAM-L Diff-Runs: ' + runs.length);
const cl = [];
for (const [x, y] of runs) {
  if (cl.length && x - cl[cl.length - 1][1] < 128) cl[cl.length - 1][1] = y; else cl.push([x, y]);
}
for (const [x, y] of cl.slice(0, 40)) console.log('  0x' + (0x200000 + x).toString(16) + '..0x' + (0x200000 + y).toString(16) + '  (' + (y - x) + ' B)');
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
// 4bpp Render eines Bereichs
for (const [tag, src] of [['A', a], ['B', b]]) {
  for (const width of [256, 512]) {
    const from = 0x2d4000 - 0x200000;
    const rows = 256;
    pngGray('_work/diff' + tag + '_4bpp_' + width + '.png', width, rows, (x, y) => {
      const byte = src[from + y * (width / 2) + (x >> 1)];
      const v = (x & 1) ? (byte & 15) : (byte >> 4);
      return v * 17;
    });
  }
  // 16bpp
  for (const width of [256, 512]) {
    const from = 0x2d4000 - 0x200000;
    const rows = 200;
    pngGray('_work/diff' + tag + '_16bpp_' + width + '.png', width, rows, (x, y) => {
      const v = src.readUInt16BE(from + (y * width + x) * 2);
      const r = (v & 0x1f) * 8, g = ((v >> 5) & 0x1f) * 8, bb = ((v >> 10) & 0x1f) * 8;
      return (r * 3 + g * 6 + bb) / 10;
    });
  }
}
