// r641a.js - Systematisch: (bpp x Breite) finden, bei dem Zeilen-Luecken (Textzeilen) auftreten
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
function profile(out, bpp, W) {
  const px = 8 / bpp;              // Pixel je Byte
  const bpr = W / px;              // Bytes je Zeile
  if (bpr < 1 || bpr !== Math.floor(bpr)) return null;
  const rows = Math.floor(out.length / bpr);
  if (rows < 8) return null;
  let blank = 0, prof = '';
  for (let y = 0; y < rows; y++) {
    let ink = 0;
    for (let b = 0; b < bpr; b++) {
      const v = out[y * bpr + b];
      if (bpp === 4) { if (v >> 4) ink++; if (v & 15) ink++; }
      else if (bpp === 2) { for (let s = 0; s < 4; s++) if ((v >> (6 - 2 * s)) & 3) ink++; }
      else { for (let s = 0; s < 8; s++) if ((v >> (7 - s)) & 1) ink++; }
    }
    const f = ink / W;
    if (f === 0) blank++;
    prof += f === 0 ? ' ' : f < 0.05 ? '.' : f < 0.2 ? ':' : f < 0.5 ? '+' : '#';
  }
  return { rows, blank, prof };
}
for (const [id, off] of [[71, 0x1cefc], [75, 0x1d9be], [81, 0x1ffd6]]) {
  const len = eu.readUInt16BE(off);
  const out = lzss(eu, off + 2, len, 200000);
  console.log('\n########## Datensatz ' + id + ' (' + out.length + ' B) ##########');
  const best = [];
  for (const bpp of [4, 2, 1]) {
    for (let W = 64; W <= 512; W += 8) {
      const r = profile(out, bpp, W);
      if (r && r.blank >= 3) best.push([bpp, W, r.blank, r.rows, r.prof]);
    }
  }
  best.sort((a, b) => b[2] / b[3] - a[2] / a[3]);
  for (const [bpp, W, blank, rows, prof] of best.slice(0, 6)) {
    console.log('bpp=' + bpp + ' W=' + W + '  Zeilen=' + rows + '  leere=' + blank);
    console.log('  |' + prof.slice(0, 160) + '|');
  }
  if (!best.length) console.log('keine Kombination mit >=3 leeren Zeilen');
}
