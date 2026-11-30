// r653a.js — LZSS-Streams im FR-geänderten Bereich 0x28454..0x2C559 suchen (Text?)
const fs = require('fs');
const d = fs.readFileSync('_work/PROGRAM004.bin');
function lzss(buf, off, len) {
  let src = off, remain = len;
  const ring = Buffer.alloc(4096);
  let pos = 0x0fee, bits = 0;
  const out = [];
  const nb = () => (remain > 0 ? (remain--, buf[src++]) : -1);
  const put = (b) => { ring[pos & 0xfff] = b; pos = (pos + 1) & 0xfff; out.push(b); };
  for (;;) {
    bits >>= 1;
    if ((bits & 0x100) === 0) { const b = nb(); if (b < 0) break; bits = 0xff00 | b; }
    if (bits & 1) { const b = nb(); if (b < 0) break; put(b); }
    else {
      const b1 = nb(), b2 = nb();
      if (b1 < 0 || b2 < 0) break;
      const mp = ((b2 & 0xf0) << 4) | b1, ml = (b2 & 0x0f) + 2;
      for (let i = 0; i < ml; i++) put(ring[(mp + i) & 0xfff]);
    }
    if (out.length > 60000) break;
  }
  return Buffer.from(out);
}
const A = 0x28454, B = 0x2c559;
const found = [];
for (let p = A; p < B; p += 2) {
  const len = d.readUInt16BE(p);
  if (len < 16 || len > 6000 || p + 2 + len > d.length) continue;
  const out = lzss(d, p + 2, len);
  if (out.length < 30) continue;
  let asc = 0;
  for (const b of out) if ((b >= 32 && b < 127) || b === 10 || b === 13) asc++;
  const ratio = asc / out.length;
  if (ratio > 0.6) {
    const m = out.toString('latin1').match(/[ -~]{12,}/);
    found.push([p, len, out.length, ratio, m ? m[0].slice(0, 70) : '']);
  }
}
console.log('Textverdaechtige LZSS-Streams: ' + found.length);
for (const [p, len, ol, r, s] of found.slice(0, 20)) {
  console.log('  0x' + p.toString(16) + '  kompr=' + len + ' -> ' + ol + '  ASCII=' + (100 * r).toFixed(0) + '%  ' + JSON.stringify(s));
}
