// r618a.js - LZSS-Decoder (FUN_002a6c88) auf Buch-Datensaetze, Ring-Puffer 4096, Start 0xFEE
const fs = require('fs');
const zlib = require('zlib');
const eu = fs.readFileSync('_work/PROGRAM004.bin');
const BASE = 0x292000;

function lzss(off, len, maxOut) {
  let src = off + 2, remain = len;
  const ring = Buffer.alloc(4096);
  let pos = 0xfee;
  let bits = 0;
  const out = [];
  let inMatch = false, matchPos = 0, matchLen = 0, matchIdx = 0;
  const nb = () => (remain > 0 ? (remain--, eu[src++]) : -1);
  const put = (b) => { ring[pos & 0xfff] = b; pos = (pos + 1) & 0xfff; out.push(b); };
  while (out.length < (maxOut || 1e9)) {
    if (!inMatch) {
      bits = bits >> 1;
      if ((bits & 0x100) === 0) {
        const b = nb(); if (b < 0) break;
        bits = 0xff00 | b;
      }
      if ((bits & 1) === 0) {
        const b1 = nb(); if (b1 < 0) break;
        const b2 = nb(); if (b2 < 0) break;
        matchPos = ((b2 & 0xf0) << 4) | b1;
        matchLen = (b2 & 0x0f) + 2;
        matchIdx = 0;
        inMatch = true;
      } else {
        const b = nb(); if (b < 0) break;
        put(b);
        continue;
      }
    }
    // Kopierschleife
    const b = ring[(matchPos + matchIdx) & 0xfff];
    put(b);
    matchIdx++;
    if (matchIdx + 1 > matchLen) inMatch = false;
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
  const out = lzss(off, len, 20000);
  console.log('Datensatz ' + id + ': ein=' + len + ' B -> aus=' + out.length + ' B = ' + (out.length / 32).toFixed(2) + ' Tiles');
  tileRender('_work/lz' + id + '.png', out, 12, 3);
}
