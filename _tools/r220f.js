// r220f.js — Strings in PROGRAM.495 / 501, Groessen 5xx
const fs = require('fs');
const { makeFsm } = require('./iso_fs.js');
const F = makeFsm(fs.readFileSync('Original_CD/Dark Savior (Europe) (Track 1).bin'));

const root = F.readDir(20);
const dir = root.find(e => e.name.toUpperCase() === 'D_SAVIOR');
const list = F.readDir(dir.extent);
console.log('--- Dateien 500..535');
for (const e of list) {
  const m = e.name.match(/^PROGRAM\.(\d+)$/);
  if (m && +m[1] >= 500 && +m[1] <= 535) console.log('  ' + e.name + '  ' + e.size);
}

function strings(path, lo, hi, minLen) {
  const d = F.readFile(path);
  hi = Math.min(hi, d.length);
  console.log('\n--- ' + path + ' Strings 0x' + lo.toString(16) + '..0x' + hi.toString(16));
  let s = '', st = lo;
  for (let i = lo; i < hi; i++) {
    const b = d[i];
    if (b >= 32 && b < 127) { if (!s.length) st = i; s += String.fromCharCode(b); }
    else { if (s.length >= minLen) console.log('  0x' + st.toString(16) + ': ' + JSON.stringify(s)); s = ''; }
  }
  if (s.length >= minLen) console.log('  0x' + st.toString(16) + ': ' + JSON.stringify(s));
}
strings('D_SAVIOR/PROGRAM.495', 0x1000, 0x5000, 4);
