// r257a.js — PROGRAM.506 Texttabelle exakt parsen (u16-Laenge + 16-Bit-BE-Zeichen)
const fs = require('fs');
const { makeFsm } = require('./iso_fs.js');
const EU = makeFsm(fs.readFileSync('Original_CD/Dark Savior (Europe) (Track 1).bin'));
const d = EU.readFile('D_SAVIOR/PROGRAM.506');
const lo = 0x24c00, hi = 0x25600;
let p = lo;
const out = [];
while (p < hi) {
  const L = d.readUInt16BE(p);
  if (L < 4 || L > 300 || (L & 1)) { p += 2; continue; }
  if (p + 2 + L > d.length) break;
  let s = '', ok = true;
  for (let k = 0; k < L; k += 2) {
    const hiB = d[p + 2 + k], c = d[p + 2 + k + 1];
    if (hiB !== 0) { ok = false; break; }
    s += (c >= 0x20 && c < 0x7f) ? String.fromCharCode(c) : '[' + c.toString(16) + ']';
  }
  if (!ok) { p += 2; continue; }
  out.push({ off: p, len: L, s });
  p += 2 + L;
  if (p + 1 < d.length && d.readUInt16BE(p) === 0) p += 2;
}
console.log('Strings: ' + out.length);
for (const e of out) console.log('0x' + e.off.toString(16).padStart(6, '0') + '  L=' + String(e.len / 2).padStart(3) + '  ' + JSON.stringify(e.s));
