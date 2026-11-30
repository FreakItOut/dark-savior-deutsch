// r638a.js - Selbsttest: EU- und FR-Version derselben Datensaetze dekodieren (Laengen-Vergleich)
const fs = require('fs');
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
const recs = [[71, 0x1cefc], [75, 0x1d9be], [76, 0x1e06e], [79, 0x1ef00], [80, 0x1f3fc], [81, 0x1ffd6], [63, 0x1b9ba], [70, 0x1ccc8], [77, 0x1e4b2], [78, 0x1e8fc]];
for (const [id, off] of recs) {
  const le = eu.readUInt16BE(off), lf = fr.readUInt16BE(off);
  const oe = lzss(eu, off + 2, le, 200000);
  const of = lzss(fr, off + 2, lf, 200000);
  let same = 0;
  for (let i = 0; i < Math.min(oe.length, of.length); i++) if (oe[i] === of[i]) same++;
  console.log('[' + id + '] EU len=0x' + le.toString(16) + '->' + oe.length + '  FR len=0x' + lf.toString(16) + '->' + of.length +
    '  Delta=' + (of.length - oe.length) + '  gleiche Bytes=' + (100 * same / Math.max(1, Math.min(oe.length, of.length))).toFixed(1) + '%');
}
