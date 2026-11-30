// r617a.js - RLE-Decoder (FUN_002a34d4) auf die Buch-Datensaetze anwenden und rendern
const fs = require('fs');
const zlib = require('zlib');
const eu = fs.readFileSync('_work/PROGRAM004.bin');
const BASE = 0x292000;

function decode(off, len) {
  const data = eu.subarray(off + 2, off + 2 + len);
  let p = 0, cnt = 0, flag = 0;
  const out = [];
  let guard = 0;
  while (guard++ < 200000) {
    if (cnt <= 0) {
      if (flag & 0x80) p++;                 // letztes Wiederholungs-Byte ueberspringen
      if (p >= data.length) break;
      const c = data[p++];
      cnt = c; flag = 0;
      if (c & 0x80) { cnt = c & 0x7f; flag = 0x80; }
      if (cnt === 0) break;                 // Endmarke
    }
    let v;
    if (!(flag & 0x80)) { if (p >= data.length) break; v = data[p++]; }
    else v = data[p];
    out.push(v); cnt--;
  }
  return Buffer.from(out);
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
// Tiles: 8x8 4bpp, 32 B; Anordnung tilesPerRow x rows
function tileRender(path, buf, tilesPerRow, scale, maxTiles) {
  const tiles = Math.min(Math.floor(buf.length / 32), maxTiles || 1e9);
  const rows = Math.ceil(tiles / tilesPerRow);
  const cw = 8 * scale + 1, ch = 8 * scale + 1;
  pngGray(path, tilesPerRow * cw, rows * ch, (x, y) => {
    const tx = Math.floor(x / cw), ty = Math.floor(y / ch), t = ty * tilesPerRow + tx;
    if (t >= tiles) return 0;
    const lx = Math.floor((x % cw) / scale), ly = Math.floor((y % ch) / scale);
    if (lx >= 8 || ly >= 8) return 50;
    const byte = buf[t * 32 + ly * 4 + (lx >> 1)];
    const v = (lx & 1) ? (byte & 15) : (byte >> 4);
    return v * 17;
  });
}
const recs = [[63, 0x1b9ba], [71, 0x1cefc], [75, 0x1d9be], [76, 0x1e06e], [79, 0x1ef00], [80, 0x1f3fc], [81, 0x1ffd6], [54, 0x1ad0c], [70, 0x1ccc8]];
for (const [id, off] of recs) {
  const len = eu.readUInt16BE(off);
  const out = decode(off, len);
  console.log('Datensatz ' + id + ': RLE-Eingabe ' + len + ' B -> Ausgabe ' + out.length + ' B (' + (out.length / 32).toFixed(1) + ' Tiles)');
  tileRender('_work/rle' + id + '.png', out, 12, 3);
}
