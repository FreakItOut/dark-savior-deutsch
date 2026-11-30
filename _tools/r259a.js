// r259a.js — Tabelle strikt parsen (Start 0x24D02) und Endpunkt pruefen
const fs = require('fs');
const { makeFsm } = require('./iso_fs.js');
const EU = makeFsm(fs.readFileSync('Original_CD/Dark Savior (Europe) (Track 1).bin'));
const d = EU.readFile('D_SAVIOR/PROGRAM.506');
let p = 0x24d04;
const out = [];
for (let guard = 0; guard < 200; guard++) {
  if (d.readUInt16BE(p) === 0xffff) { console.log('Ende (FFFF) bei 0x' + p.toString(16)); break; }
  const L = d.readUInt16BE(p);
  if (L < 2 || L > 300 || (L & 1)) { console.log('Abbruch: L=0x' + L.toString(16) + ' bei 0x' + p.toString(16)); break; }
  let s = '', ok = true;
  for (let k = 0; k < L; k += 2) {
    const hi = d[p + 2 + k], c = d[p + 2 + k + 1];
    if (hi !== 0) { ok = false; break; }
    s += (c >= 0x20 && c < 0x7f) ? String.fromCharCode(c) : '[' + c.toString(16) + ']';
  }
  const term = d.readUInt16BE(p + 2 + L);
  if (!ok || term !== 0) { console.log('Abbruch: Terminator=0x' + term.toString(16) + ' ok=' + ok + ' bei 0x' + p.toString(16)); break; }
  out.push({ off: p, L, s });
  p += 2 + L + 2;
}
console.log('Eintraege: ' + out.length + '  Ende 0x' + p.toString(16));
for (const e of out) console.log('0x' + e.off.toString(16).padStart(6, '0') + '  L=' + String(e.L / 2).padStart(3) + '  ' + JSON.stringify(e.s));
