// r249a.js — 16-Bit-ASCII-Strings in PROGRAM.506 (Speichermenue)
const fs = require('fs');
const { makeFsm } = require('./iso_fs.js');
const EU = makeFsm(fs.readFileSync('Original_CD/Dark Savior (Europe) (Track 1).bin'));
const FR = makeFsm(fs.readFileSync('_work/fr_track1.bin'));
const a = EU.readFile('D_SAVIOR/PROGRAM.506');
const b = FR.readFile('D_SAVIOR/PROGRAM.506');
function strings16(d, lo, hi, min) {
  const out = [];
  let s = '', st = 0;
  for (let i = lo; i + 1 < hi; i += 2) {
    const c = d[i], hi2 = d[i + 1];
    if (hi2 === 0 && c >= 32 && c < 127) { if (!s.length) st = i; s += String.fromCharCode(c); }
    else { if (s.length >= min) out.push([st, s]); s = ''; }
  }
  if (s.length >= min) out.push([st, s]);
  return out;
}
console.log('=== EU PROGRAM.506, 16-Bit-Strings 0x24000..0x26000');
for (const [o, s] of strings16(a, 0x24000, 0x26000, 3)) console.log('0x' + o.toString(16) + ': ' + JSON.stringify(s));
console.log('\n=== FR PROGRAM.506, gleicher Bereich');
for (const [o, s] of strings16(b, 0x24000, 0x26000, 3)) console.log('0x' + o.toString(16) + ': ' + JSON.stringify(s));
console.log('\n=== EU ganze Datei, Strings >= 8 (max 80)');
let n = 0;
for (const [o, s] of strings16(a, 0, a.length, 8)) { console.log('0x' + o.toString(16) + ': ' + JSON.stringify(s)); if (++n > 80) break; }
