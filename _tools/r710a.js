// r710a.js — Buch-Records dekodieren (10-Bit) und Codes anzeigen
const fs = require('fs');
const file = process.argv[2] || '_work/buch_PROGRAM004.bin';
const d = fs.readFileSync(file);
const START = 0x246b4; // Datei-Offset (RAM 0x2B66B4 - 0x292000)
function records(d) {
  const out = [];
  let p = START;
  for (;;) {
    const len = d[p];
    if (len === 0) break;
    out.push({ off: p + 1, len });
    p += 1 + len;
  }
  return out;
}
function decode(d, off, len) {
  const n = Math.floor(len * 8 / 10);
  const codes = [];
  let bitPos = 0;
  for (let i = 0; i < n; i++) {
    let v = 0;
    for (let b = 0; b < 10; b++) {
      const byte = d[off + (bitPos >> 3)];
      const bit = (byte >> (7 - (bitPos & 7))) & 1;
      v = (v << 1) | bit;
      bitPos++;
    }
    codes.push(v);
  }
  return codes;
}
const recs = records(d);
console.log('Records: ' + recs.length);
for (const idx of [91, 129, 79, 119, 197]) {
  const r = recs[idx];
  if (!r) continue;
  const c = decode(d, r.off, r.len);
  const txt = c.map((x) => x >= 32 && x < 127 ? String.fromCharCode(x) : '[' + x.toString(16) + ']').join('');
  console.log('#' + idx + ' len=' + r.len + ' codes=' + c.length + ': ' + txt);
  console.log('   Codes: ' + c.slice(0, 40).join(','));
}
