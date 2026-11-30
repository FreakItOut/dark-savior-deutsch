// r639a.js - Bildbreite bestimmen: Tintenprofil je Zeile fuer verschiedene Breiten
const fs = require('fs');
const eu = fs.readFileSync('_work/PROGRAM004.bin');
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
const off = 0x1cefc;
const len = eu.readUInt16BE(off);
const out = lzss(eu, off + 2, len, 200000);
console.log('Ausgabe: ' + out.length + ' B (' + (out.length / 32).toFixed(1) + ' Tiles)');
for (const W of [48, 64, 96, 128, 144, 160, 192, 224, 256, 288, 320, 384, 448, 512]) {
  const bpr = W / 2;
  const rows = Math.floor(out.length / bpr);
  if (rows < 4) continue;
  let prof = '';
  let inkRows = 0;
  for (let y = 0; y < rows; y++) {
    let ink = 0;
    for (let b = 0; b < bpr; b++) { const v = out[y * bpr + b]; if (v >> 4) ink++; if (v & 15) ink++; }
    const f = ink / (bpr * 2);
    prof += f === 0 ? ' ' : f < 0.06 ? '.' : f < 0.2 ? ':' : f < 0.5 ? '+' : '#';
    if (f > 0.02) inkRows++;
  }
  console.log('\nW=' + W + '  Zeilen=' + rows + '  Tintenzeilen=' + inkRows);
  console.log('  |' + prof + '|');
}
