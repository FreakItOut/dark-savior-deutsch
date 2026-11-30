// r161i.js — PROGRAM.514 Chunk 0 @0xAC: Bytes + 4bpp-Renderings
const fs = require('fs');
const zlib = require('zlib');
const { makeFsm } = require('./iso_fs.js');
const EU = makeFsm(fs.readFileSync('Original_CD/Dark Savior (Europe) (Track 1).bin'));
const b = EU.readFile('D_SAVIOR/PROGRAM.514');
let tab = null;
function crc32(buf) { if (!tab) { tab = new Int32Array(256); for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) c = (c & 1) ? (0xEDB88320 ^ (c >>> 1)) : (c >>> 1); tab[n] = c; } } let c = -1; for (let i = 0; i < buf.length; i++) c = tab[(c ^ buf[i]) & 255] ^ (c >>> 8); return c ^ -1; }
function chunk(type, data) { const len = Buffer.alloc(4); len.writeUInt32BE(data.length); const td = Buffer.concat([Buffer.from(type, 'latin1'), data]); const cr = Buffer.alloc(4); cr.writeUInt32BE(crc32(td) >>> 0); return Buffer.concat([len, td, cr]); }
function pngGray(path, w, h, get) {
  const raw = Buffer.alloc((w + 1) * h);
  for (let y = 0; y < h; y++) { raw[y * (w + 1)] = 0; for (let x = 0; x < w; x++) raw[y * (w + 1) + 1 + x] = get(x, y) & 255; }
  const ihdr = Buffer.alloc(13); ihdr.writeUInt32BE(w, 0); ihdr.writeUInt32BE(h, 4); ihdr[8] = 8; ihdr[9] = 0;
  fs.writeFileSync(path, Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', ihdr), chunk('IDAT', zlib.deflateSync(raw, { level: 9 })), chunk('IEND', Buffer.alloc(0))]));
}
function vis(s, n) {
  for (let o = s; o < s + n; o += 16) {
    let h = '', a = '';
    for (let k = o; k < Math.min(o + 16, s + n); k++) { h += b[k].toString(16).padStart(2, '0') + ' '; const c = b[k]; a += (c >= 32 && c < 127) ? String.fromCharCode(c) : '.'; }
    console.log('0x' + o.toString(16).padStart(5, '0') + ': ' + h.padEnd(48) + ' ' + a);
  }
}
console.log('=== Chunk 0: 0x0AC-0x180 ===');
vis(0xAC, 0xD4);
console.log('=== als u16 BE ===');
let s = '';
for (let o = 0xAC; o < 0xAC + 0x60; o += 2) s += b.readUInt16BE(o).toString(16) + ' ';
console.log('  ' + s);
function render(start, bytes, widthBytes, scale, path) {
  const rows = Math.floor(bytes / widthBytes);
  const W = widthBytes * 2 * scale, H = rows * scale;
  pngGray(path, W, H, (x, y) => {
    const sx = Math.floor(x / scale), sy = Math.floor(y / scale);
    const byte = b[start + sy * widthBytes + (sx >> 1)];
    return ((sx & 1) ? (byte & 15) : (byte >> 4)) * 17;
  });
  console.log(path + ' ' + W + 'x' + H);
}
render(0xAC, 0x78E, 16, 4, '_work/p514_c0_w16.png');
render(0xAC, 0x78E, 32, 3, '_work/p514_c0_w32.png');
render(0xAC, 0x78E, 8, 6, '_work/p514_c0_w8.png');
