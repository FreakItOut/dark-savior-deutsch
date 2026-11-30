// r711a.js — Codes einzelner Records vergleichen (EU vs DE)
const fs = require('fs');
function load(file) { return fs.readFileSync(file); }
const START = 0x246b4;
function records(d) {
  const out = [];
  let p = START;
  for (;;) { const len = d[p]; if (len === 0) break; out.push({ off: p + 1, len }); p += 1 + len; }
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
      v = (v << 1) | ((byte >> (7 - (bitPos & 7))) & 1);
      bitPos++;
    }
    codes.push(v);
  }
  return codes;
}
const eu = load('_work/PROGRAM004.bin');
const de = load('_work/buch_PROGRAM004.bin');
const re = records(eu), rd = records(de);
for (const idx of [80, 86, 87, 90, 95]) {
  const a = re[idx], b = rd[idx];
  const ca = decode(eu, a.off, a.len), cb = decode(de, b.off, b.len);
  const s = (c) => c.map((x) => x >= 32 && x < 127 ? String.fromCharCode(x) : '[' + x.toString(16).padStart(2, '0') + ']').join('');
  console.log('#' + idx);
  console.log('  EU: ' + s(ca));
  console.log('  DE: ' + s(cb));
}
