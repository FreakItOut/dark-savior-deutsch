// r642a.js - EU/FR-Differenzbild der dekodierten Datensaetze (wo wurde Text geaendert?)
const fs = require('fs');
const zlib = require('zlib');
const eu = fs.readFileSync('_work/PROGRAM004.bin');
const fr = fs.readFileSync('_work/fr_PROGRAM004.bin');
function lzss(d, off, len, maxOut) {
  let src = off, remain = len;
  const ring = Buffer.alloc(4096);
  let pos = 0xfee, bits = 0;
  const out = [];
  let inMatch = false, matchPos = 0, matchLen = 0, matchIdx = 0;
  const nb = () => (remain > 0 ? (remain--, d[src++]) : -1);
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
function pngGray(path, w, h, get) {
  const raw = Buffer.alloc((w + 1) * h);
  for (let y = 0; y < h; y++) { raw[y * (w + 1)] = 0; for (let x = 0; x < w; x++) raw[y * (w + 1) + 1 + x] = Math.max(0, Math.min(255, get(x, y) | 0)); }
  const idat = zlib.deflateSync(raw, { level: 9 });
  const tab = new Int32Array(256);
  for (let i = 0; i < 256; i++) { let c = i; for (let k = 0; k < 8; k++) c = (c & 1) ? (0xEDB88320 ^ (c >>> 1)) : (c >>> 1); tab[i] = c; }
  const crc = (buf) => { let c = -1; for (let i = 0; i < buf.length; i++) c = tab[(c ^ buf[i]) & 255] ^ (c >>> 8); return (c ^ -1) >>> 0; };
  const chunk = (t, x) => { const l = Buffer.alloc(4); l.writeUInt32BE(x.length); const td = Buffer.concat([Buffer.from(t, 'latin1'), x]); const cb = Buffer.alloc(4); cb.writeUInt32BE(crc(td)); return Buffer.concat([l, td, cb]); };
  const ih = Buffer.alloc(13); ih.writeUInt32BE(w, 0); ih.writeUInt32BE(h, 4); ih[8] = 8; ih[9] = 0;
  fs.writeFileSync(path, Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', ih), chunk('IDAT', idat), chunk('IEND', Buffer.alloc(0))]));
  console.log(path);
}
for (const [id, off] of [[71, 0x1cefc], [75, 0x1d9be]]) {
  const oe = lzss(eu, off + 2, eu.readUInt16BE(off), 200000);
  const of = lzss(fr, off + 2, fr.readUInt16BE(off), 200000);
  console.log('[' + id + '] EU=' + oe.length + ' FR=' + of.length);
  for (const W of [96, 128, 192]) {
    const bpr = W / 2;
    const rows = Math.min(Math.floor(oe.length / bpr), Math.floor(of.length / bpr));
    pngGray('_work/d' + id + '_' + W + '.png', W, rows, (x, y) => {
      const a = oe[y * bpr + (x >> 1)], b = of[y * bpr + (x >> 1)];
      const na = (x & 1) ? (a & 15) : (a >> 4);
      const nb2 = (x & 1) ? (b & 15) : (b >> 4);
      if (na === nb2) return na ? 200 : 0;
      return 255;
    });
  }
}
