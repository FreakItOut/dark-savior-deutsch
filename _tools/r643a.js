// r643a.js - LZSS-Gegentest: PROGRAM.507 Dialogzone (0x1FCA = 8138) dekodieren -> englischer Text?
const fs = require('fs');
const { makeFsm } = require('./iso_fs.js');
const F = makeFsm(fs.readFileSync('Original_CD/Dark Savior (Europe) (Track 1).bin'));
const d = F.readFile('D_SAVIOR/PROGRAM.507');
console.log('PROGRAM.507: ' + d.length + ' B');
console.log('Kopf 0x1FC0..0x1FE0: ' + [...d.subarray(0x1fc0, 0x1fe0)].map((x) => x.toString(16).padStart(2, '0')).join(' '));
function lzss(off, len, maxOut) {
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
for (const start of [0x1fca, 0x1fcc, 0x1fce, 0x1fd0]) {
  const out = lzss(start, Math.min(20000, d.length - start), 30000);
  let ascii = 0; for (const b of out) if (b >= 32 && b < 127) ascii++;
  console.log('\nStart 0x' + start.toString(16) + ': aus ' + out.length + ' B, ASCII ' + (100 * ascii / Math.max(1, out.length)).toFixed(1) + '%');
  let s = '';
  for (let i = 0; i < Math.min(out.length, 300); i++) { const b = out[i]; s += b >= 32 && b < 127 ? String.fromCharCode(b) : '.'; }
  console.log('  ' + s.match(/.{1,100}/g).join('\n  '));
}
