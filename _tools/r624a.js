// r624a.js - LZSS-Ausgaben als ASCII/Histogramm pruefen (Text?)
const fs = require('fs');
const eu = fs.readFileSync('_work/PROGRAM004.bin');
function lzss(off, len, maxOut) {
  let src = off + 2, remain = len;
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
  return { out: Buffer.from(out), consumed: len - remain };
}
const recs = [[63, 0x1b9ba], [70, 0x1ccc8], [71, 0x1cefc], [75, 0x1d9be], [80, 0x1f3fc]];
for (const [id, off] of recs) {
  const len = eu.readUInt16BE(off);
  const { out, consumed } = lzss(off, len, 40000);
  let ascii = 0; for (const b of out) if (b >= 32 && b < 127) ascii++;
  const hist = new Map();
  for (const b of out) hist.set(b, (hist.get(b) || 0) + 1);
  const top = [...hist].sort((a, b) => b[1] - a[1]).slice(0, 10);
  console.log('\n[' + id + '] ein=' + len + ' verbraucht=' + consumed + ' aus=' + out.length + '  ASCII=' + (100 * ascii / out.length).toFixed(1) + '%  versch.=' + hist.size);
  console.log('  Top: ' + top.map(([b, c]) => b.toString(16) + ':' + (100 * c / out.length).toFixed(1) + '%').join(' '));
  let s = '';
  for (let i = 0; i < Math.min(out.length, 400); i++) { const b = out[i]; s += b >= 32 && b < 127 ? String.fromCharCode(b) : '.'; }
  console.log('  ' + s.match(/.{1,100}/g).join('\n  '));
}
