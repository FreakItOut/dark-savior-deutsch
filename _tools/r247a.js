// r247a.js — BMP -> PNG (24/32 Bit) fuer die Menue-Ansicht
const fs = require('fs');
const zlib = require('zlib');
const b = fs.readFileSync('Deutsch_Patch/menu.bmp');
console.log('BMP ' + b.length + ' B  Typ=' + b.toString('latin1', 0, 2));
const dataOff = b.readUInt32LE(10);
const w = b.readInt32LE(18), h = b.readInt32LE(22);
const bpp = b.readUInt16LE(28);
const comp = b.readUInt32LE(30);
console.log('w=' + w + ' h=' + h + ' bpp=' + bpp + ' compression=' + comp + ' dataOff=' + dataOff);
const palette = [];
if (bpp === 8) {
  const n = b.readUInt32LE(46) || 256;
  for (let i = 0; i < n; i++) palette.push([b[54 + i * 4 + 2], b[54 + i * 4 + 1], b[54 + i * 4]]);
}
function getPix(x, y) {
  const rowSize = Math.floor((bpp * w + 31) / 32) * 4;
  const row = h > 0 ? (h - 1 - y) : y;
  const o = dataOff + row * rowSize;
  if (bpp === 24) return [b[o + x * 3 + 2], b[o + x * 3 + 1], b[o + x * 3]];
  if (bpp === 32) return [b[o + x * 4 + 2], b[o + x * 4 + 1], b[o + x * 4]];
  if (bpp === 8) { const p = palette[b[o + x]] || [0, 0, 0]; return p; }
  if (bpp === 16) { const v = b.readUInt16LE(o + x * 2); return [(v >> 10) & 31 << 3, (v >> 5) & 31 << 3, v & 31 << 3]; }
  return [0, 0, 0];
}
const W = Math.abs(w), H = Math.abs(h);
const raw = Buffer.alloc((W * 3 + 1) * H);
for (let y = 0; y < H; y++) {
  raw[y * (W * 3 + 1)] = 0;
  for (let x = 0; x < W; x++) {
    const [r, g, bl] = getPix(x, y);
    raw[y * (W * 3 + 1) + 1 + x * 3] = r;
    raw[y * (W * 3 + 1) + 2 + x * 3] = g;
    raw[y * (W * 3 + 1) + 3 + x * 3] = bl;
  }
}
const idat = zlib.deflateSync(raw, { level: 9 });
const tab = new Int32Array(256);
for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) c = (c & 1) ? (0xEDB88320 ^ (c >>> 1)) : (c >>> 1); tab[n] = c; }
const crc32 = buf => { let c = -1; for (let i = 0; i < buf.length; i++) c = tab[(c ^ buf[i]) & 255] ^ (c >>> 8); return (c ^ -1) >>> 0; };
const chunk = (type, data) => {
  const len = Buffer.alloc(4); len.writeUInt32BE(data.length);
  const td = Buffer.concat([Buffer.from(type, 'latin1'), data]);
  const cb = Buffer.alloc(4); cb.writeUInt32BE(crc32(td));
  return Buffer.concat([len, td, cb]);
};
const ihdr = Buffer.alloc(13);
ihdr.writeUInt32BE(W, 0); ihdr.writeUInt32BE(H, 4); ihdr[8] = 8; ihdr[9] = 2;
fs.writeFileSync('_work/menu_view.png', Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', ihdr), chunk('IDAT', idat), chunk('IEND', Buffer.alloc(0))]));
console.log('-> _work/menu_view.png ' + W + 'x' + H);
