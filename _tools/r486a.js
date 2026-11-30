// r486a.js — Zeigertabellen im WRAM-L finden (Item-Datenstruktur?)
const fs = require('fs');
const wl = fs.readFileSync('_work/buch2_wraml_sw.bin');
function isPtr(v) { return v >= 0x00200000 && v < 0x00300000; }
let best = [];
let run = [];
for (let p = 0; p + 4 <= wl.length; p += 4) {
  const v = wl.readUInt32BE(p);
  if (isPtr(v) && (run.length === 0 || v >= run[run.length - 1][1])) run.push([p, v]);
  else {
    if (run.length >= 8) best.push(run.slice());
    run = isPtr(v) ? [[p, v]] : [];
  }
}
if (run.length >= 8) best.push(run);
console.log('Zeigertabellen >=8: ' + best.length);
for (const b of best.sort((x, y) => y.length - x.length).slice(0, 10)) {
  console.log('\n@0x' + (0x200000 + b[0][0]).toString(16) + '  ' + b.length + ' Zeiger');
  console.log('   ' + b.slice(0, 6).map(([p, v]) => '0x' + v.toString(16)).join(' '));
  // Ziel anschauen
  const target = b[0][1] - 0x200000;
  if (target >= 0 && target + 64 < wl.length) {
    let h = '', s = '';
    for (let k = 0; k < 32; k++) { const v = wl[target + k]; h += v.toString(16).padStart(2, '0') + ' '; s += v >= 32 && v < 127 ? String.fromCharCode(v) : '.'; }
    console.log('   Ziel: ' + h + s);
  }
}
