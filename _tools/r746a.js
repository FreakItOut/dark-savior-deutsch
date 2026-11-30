// r746a.js — FR-Menue-Tabelle (PROGRAM.506) dekodieren: welche Zeichencodes?
const fs = require('fs');
const { makeFsm } = require('./iso_fs.js');
const F = makeFsm(fs.readFileSync('_work/fr_track1.bin'));
const P = F.readFile('D_SAVIOR/PROGRAM.506');
let p = 0x24d04, i = 0;
const seen = new Set();
for (; i < 80; i++) {
  if (P.readUInt16BE(p) === 0xffff) { console.log('Ende nach ' + i + ' @0x' + p.toString(16)); break; }
  const L = P.readUInt16BE(p);
  let s = '', hi = [];
  for (let k = 0; k < L; k += 2) {
    const c = P.readUInt16BE(p + 2 + k);
    seen.add(c);
    s += (c >= 32 && c < 127) ? String.fromCharCode(c) : '[' + c.toString(16) + ']';
    if (c > 0x7e) hi.push(c.toString(16));
  }
  console.log(String(i).padStart(2) + ' L=' + L + ' ' + JSON.stringify(s));
  p += 2 + L + 2;
}
console.log('Codes > 0x7E: ' + [...seen].filter(c => c > 0x7e).map(c => '0x' + c.toString(16)).join(' '));
