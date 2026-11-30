// r630a.js - Sequentieller [u16 len][payload]-Walk durch 0x17B4C..0x25500 + LZSS-Dekodierung
const fs = require('fs');
const eu = fs.readFileSync('_work/PROGRAM004.bin');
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
let p = 0x17b4c, n = 0, total = 0;
const rows = [];
while (p + 2 <= 0x25500 && n < 200) {
  const len = eu.readUInt16BE(p);
  if (len === 0 || len > 0x2000) { console.log('Abbruch bei 0x' + p.toString(16) + ' len=0x' + len.toString(16)); break; }
  const out = lzss(p + 2, len, 40000);
  let ink = 0;
  for (const b of out) { if (b & 0xf0) ink++; if (b & 0x0f) ink++; }
  rows.push([n, p, len, out.length, ink / (out.length * 2)]);
  total += out.length;
  p += 2 + len + (len & 1);
  if (p & 1) p++;
  n++;
}
console.log('Datensaetze: ' + n + '  Ende 0x' + p.toString(16) + '  Ausgabe gesamt ' + total + ' B');
console.log('idx  Datei   len   aus   ink%');
for (const r of rows) console.log(String(r[0]).padStart(3) + '  0x' + r[1].toString(16) + '  ' + r[2] + '  ' + r[3] + '  ' + (100 * r[4]).toFixed(1));
