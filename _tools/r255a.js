// r255a.js — FR-Patch: PROGRAM.506-Texttabelle (16-Bit) auslesen
const fs = require('fs');
const { makeFsm } = require('./iso_fs.js');
const EU = makeFsm(fs.readFileSync('Original_CD/Dark Savior (Europe) (Track 1).bin'));
const FR = makeFsm(fs.readFileSync('_work/fr_track1.bin'));
function strings(d, lo, hi, min) {
  const out = [];
  for (let p = lo; p + 1 < hi;) {
    const c = d.readUInt16BE(p);
    if (c >= 0x20 && c < 0x7f) {
      let s = '', q = p;
      while (q + 1 < hi) {
        const v = d.readUInt16BE(q);
        if (v >= 0x20 && v < 0x7f) { s += String.fromCharCode(v); q += 2; }
        else if (v === 0x0a || v === 0x0d) { s += '|'; q += 2; }
        else break;
      }
      if (s.length >= min) { out.push([p, s]); p = q; continue; }
    }
    p += 2;
  }
  return out;
}
const a = EU.readFile('D_SAVIOR/PROGRAM.506');
const b = FR.readFile('D_SAVIOR/PROGRAM.506');
const ea = strings(a, 0x24c00, Math.min(0x26000, a.length - 2), 4);
const eb = strings(b, 0x24c00, Math.min(0x26000, b.length - 2), 4);
console.log('EU: ' + ea.length + '   FR: ' + eb.length);
for (let i = 0; i < Math.max(ea.length, eb.length); i++) {
  const x = ea[i] || [0, ''];
  const y = eb[i] || [0, ''];
  console.log('0x' + x[0].toString(16).padStart(6, '0') + '/' + ('0x' + y[0].toString(16)).padEnd(8) + ' EU ' + JSON.stringify(x[1]));
  console.log('                 FR ' + JSON.stringify(y[1]));
}
