// r160r.js — 507 als 4bpp-Bitmap rendern (PNG), mehrere Varianten
const fs = require('fs');
const zlib = require('zlib');
const { makeFsm } = require('./iso_fs.js');
const EU = makeFsm(fs.readFileSync('Original_CD/Dark Savior (Europe) (Track 1).bin'));
const b = EU.readFile('D_SAVIOR/PROGRAM.507');

function pngGray(path, w, h, get) {
  const raw = Buffer.alloc((w + 1) * h);
  for (let y = 0; y < h; y++) {
    raw[y * (w + 1)] = 0;
    for (let x = 0; x < w; x++) raw[y * (w + 1) + 1 + x] = get(x, y) & 255;
  }
  const idat = zlib.deflateSync(raw, { level: 9 });
  function chunk(type, data) {
    const len = Buffer.alloc(4); len.writeUInt32BE(data.length);
    const td = Buffer.concat([Buffer.from(type, 'latin1'), data]);
    const crcBuf = Buffer.alloc(4); crcBuf.writeUInt32BE(crc32(td) >>> 0);
    return Buffer.concat([len, td, crcBuf]);
  }
  let tab = null; function crc32(buf) {
    if (!tab) { tab = new Int32Array(256); for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) c = (c & 1) ? (0xEDB88320 ^ (c >>> 1)) : (c >>> 1); tab[n] = c; } }
    let c = -1; for (let i = 0; i < buf.length; i++) c = tab[(c ^ buf[i]) & 255] ^ (c >>> 8); return c ^ -1;
  }
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(w, 0); ihdr.writeUInt32BE(h, 4); ihdr[8] = 8; ihdr[9] = 0; ihdr[10] = 0; ihdr[11] = 0; ihdr[12] = 0;
  fs.writeFileSync(path, Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', ihdr), chunk('IDAT', idat), chunk('IEND', Buffer.alloc(0))]));
}

// Variante A: 4bpp, 2 px/Byte, Breite 256 px (128 B/Zeile)
function render4bpp(path, start, bytes, widthBytes, scale) {
  const rows = Math.floor(bytes / widthBytes);
  const w = widthBytes * 2 * scale, h = rows * scale;
  pngGray(path, w, h, (x, y) => {
    const sx = Math.floor(x / scale), sy = Math.floor(y / scale);
    const byte = b[start + sy * widthBytes + (sx >> 1)];
    const nib = (sx & 1) ? (byte & 15) : (byte >> 4);
    return nib * 17;
  });
  console.log(path + ': ' + w + 'x' + h + ' (4bpp, ' + widthBytes + ' B/Zeile)');
}
render4bpp('_work/507_script_4bpp.png', 0x1FC4, 0x8000, 64, 2);
render4bpp('_work/507_A_4bpp.png', 0xA000, 0x6000, 64, 2);
render4bpp('_work/507_C_4bpp.png', 0xC000, 0x6000, 64, 2);
// Variante B: 1bpp
function render1bpp(path, start, bytes, widthBytes, scale) {
  const rows = Math.floor(bytes / widthBytes);
  const w = widthBytes * 8 * scale, h = rows * scale;
  pngGray(path, w, h, (x, y) => {
    const sx = Math.floor(x / scale), sy = Math.floor(y / scale);
    const byte = b[start + sy * widthBytes + (sx >> 3)];
    return ((byte >> (7 - (sx & 7))) & 1) ? 255 : 0;
  });
  console.log(path + ': ' + w + 'x' + h + ' (1bpp, ' + widthBytes + ' B/Zeile)');
}
render1bpp('_work/507_script_1bpp.png', 0x1FC4, 0x4000, 32, 2);
