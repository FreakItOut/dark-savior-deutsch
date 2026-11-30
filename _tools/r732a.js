// r732a.js — alle 60 Menue-Strings aus dem aktuellen Build dumpen (Umlaut-Check)
const fs = require('fs');
const { makeFsm } = require('./iso_fs.js');
const F = makeFsm(fs.readFileSync('_work/de_track1.bin'));
const P = F.readFile('D_SAVIOR/PROGRAM.506');
let p = 0x24d04;
for (let i = 0; ; i++) {
  if (P.readUInt16BE(p) === 0xffff) { console.log('Ende nach ' + i); break; }
  const L = P.readUInt16BE(p);
  let s = '', hex = [];
  for (let k = 0; k < L; k += 2) {
    const c = P.readUInt16BE(p + 2 + k);
    hex.push(c.toString(16).padStart(4, '0'));
    s += (c >= 32 && c < 127) ? String.fromCharCode(c) : (c < 0x80 ? '[' + c.toString(16) + ']' : '[' + c.toString(16) + ']');
  }
  console.log(i.toString().padStart(2) + ' @' + (p - 0x24d04).toString(16) + ' L=' + L + '  ' + JSON.stringify(s));
  if (hex.some(h => parseInt(h, 16) > 0x7f)) console.log('     hex: ' + hex.join(' '));
  p += 2 + L + 2;
}
