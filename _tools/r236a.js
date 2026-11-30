// r236a.js — EU/JP 514: Sektion 1 als 1bpp/4bpp-Bitmap rendern
const fs = require('fs');
const zlib = require('zlib');
const { makeFsm } = require('./iso_fs.js');
const EU = makeFsm(fs.readFileSync('Original_CD/Dark Savior (Europe) (Track 1).bin'));
const JP = makeFsm(fs.readFileSync('Original_CD_JP/Dark Savior (Japan) (Track 1).bin'));

function pngGray(path, w, h, get) {
  const raw = Buffer.alloc((w + 1) * h);
  for (let y = 0; y < h; y++) {
    raw[y * (w + 1)] = 0;
    for (let x = 0; x < w; x++) raw[y * (w + 1) + 1 + x] = get(x, y) & 255;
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
  ihdr.writeUInt32BE(w, 0); ihdr.writeUInt32BE(h, 4); ihdr[8] = 8; ihdr[9] = 0;
  fs.writeFileSync(path, Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', ihdr), chunk('IDAT', idat), chunk('IEND', Buffer.alloc(0))]));
  console.log(path + ' ' + w + 'x' + h);
}
function render1(b, start, end, widthPx, path, scale) {
  const widthBytes = Math.ceil(widthPx / 8);
  const rows = Math.floor((end - start) / widthBytes);
  pngGray(path, widthPx * scale, Math.min(rows, 900) * scale, (x, y) => {
    const sx = (x / scale) | 0, sy = (y / scale) | 0;
    const byte = b[start + sy * widthBytes + (sx >> 3)];
    return ((byte >> (7 - (sx & 7))) & 1) ? 255 : 0;
  });
}
function render4(b, start, end, widthPx, path, scale) {
  const widthBytes = Math.ceil(widthPx / 2);
  const rows = Math.floor((end - start) / widthBytes);
  pngGray(path, widthPx * scale, Math.min(rows, 900) * scale, (x, y) => {
    const sx = (x / scale) | 0, sy = (y / scale) | 0;
    const byte = b[start + sy * widthBytes + (sx >> 1)];
    const nib = (sx & 1) ? (byte & 15) : (byte >> 4);
    return nib * 17;
  });
}
const eu = EU.readFile('D_SAVIOR/PROGRAM.514');
const jp = JP.readFile('D_SAVIOR/PROGRAM.514');
render1(eu, 0xAC, 0x83A, 16, '_work/f514_eu_1bpp16.png', 3);
render1(eu, 0xAC, 0x83A, 12, '_work/f514_eu_1bpp12.png', 4);
render4(eu, 0xAC, 0x83A, 8, '_work/f514_eu_4bpp8.png', 6);
render1(jp, 0xAC, 0x83A, 16, '_work/f514_jp_1bpp16.png', 3);
render4(jp, 0xAC, 0x83A, 8, '_work/f514_jp_4bpp8.png', 6);
