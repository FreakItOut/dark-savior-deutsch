// r637a.js - Zone 0x28454.. ansehen + LZSS-Dekodierung des Datensatzes @0x2DA6A rendern
const fs = require('fs');
const zlib = require('zlib');
const eu = fs.readFileSync('_work/PROGRAM004.bin');
const fr = fs.readFileSync('_work/fr_PROGRAM004.bin');
function lzss(off, len, maxOut) {
  let src = off, remain = len;
  const ring = Buffer.alloc(4096);
  let pos = 0xfee, bits = 0;
  const out = [];
  let inMatch = false, matchPos = 0, matchLen = 0, matchIdx = 0;
  const nb = () => (remain > 0 ? (remain--, eu[src++]) : -1);
  const put = (b) => { ring[pos & 0xfff] = b; pos = (pos + 1) & 0xfff; out.push(b); };
  while (out.length < (maxOut || 1e9)) {
    if (!inMatch) {
      bits >>= 1;
      if ((bits & 0x100) === 0) { const b = nb(); if (b < 0) break; bits = 0xff00 | b; }
      if ((bits & 1) === 0) {
        const b1 = nb(); if (b1 < 0) break;
        const b2 = nb(); if (b2 < 0) break;
        matchPos = ((b2 & 0xf0) << 4) | b1; matchLen = (b2 & 0x0f) + 2; matchIdx = 0; inMatch = true;
      } else { const b = nb(); if (b < 0) break; put(b); continue; }
    }
    put(ring[(matchPos + matchIdx) & 0xfff]);
    matchIdx++;
    if (matchIdx + 1 > matchLen) inMatch = false;
  }
  return Buffer.from(out);
}
function hex(d, a, n) {
  for (let p = a; p < a + n; p += 16) {
    let h = '', s = '';
    for (let k = 0; k < 16; k++) { const v = d[p + k]; h += (v === undefined ? '??' : v.toString(16).padStart(2, '0')) + ' '; s += v >= 32 && v < 127 ? String.fromCharCode(v) : '.'; }
    console.log('  ' + p.toString(16) + '  ' + h + ' ' + s);
  }
}
console.log('--- EU 0x28440 ---'); hex(eu, 0x28440, 0xa0);
console.log('--- FR 0x28440 ---'); hex(fr, 0x28440, 0xa0);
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
const len = eu.readUInt16BE(0x2da68);
const out = lzss(0x2da6a, len, 40000);
console.log('\nDatensatz 0x2DA68: len=0x' + len.toString(16) + ' -> aus ' + out.length + ' B');
for (const w of [96, 192, 288, 384]) {
  pngGray('_work/z_' + w + '.png', w, Math.min(300, Math.floor(out.length * 2 / w)), (x, y) => {
    const byte = out[y * (w / 2) + (x >> 1)];
    const v = (x & 1) ? (byte & 15) : (byte >> 4);
    return v * 17;
  });
}
