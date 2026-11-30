// r425a.js — Laufzeitpuffer im WRAM-H pruefen (aus fehler.yss)
const fs = require('fs');
const raw = fs.readFileSync('_work/fehler_wramh_raw.bin');
function dump(base, off, n, tag) {
  console.log('\n-- ' + tag + ' @ WRAM-H 0x' + (base + off).toString(16));
  const start = off - base;
  for (let p = start; p < start + n; p += 16) {
    let h = '', s = '';
    for (let k = 0; k < 16; k++) { const v = raw[p + k]; h += (v === undefined ? '??' : v.toString(16).padStart(2, '0')) + ' '; s += v >= 32 && v < 127 ? String.fromCharCode(v) : '.'; }
    console.log('  ' + h + ' ' + s);
  }
}
for (const [addr, tag] of [[0x060325c0, 'Puffer 1'], [0x06069390, 'Puffer 2'], [0x060693b0, 'Puffer 3']]) {
  dump(0x06000000, addr, 96, tag);
}
// 16-Bit-Textsuche im gesamten WRAM-H: u16 in 0x20..0x7E
let best = null;
for (let p = 0; p + 40 < raw.length; p += 2) {
  let ok = 0;
  for (let k = 0; k < 20; k++) {
    const v = raw.readUInt16BE(p + k * 2);
    if ((v >= 0x20 && v < 0x7f) || v === 0 || v === 0x0a) ok++;
  }
  if (ok >= 19) {
    let t = '';
    for (let k = 0; k < 20; k++) { const v = raw.readUInt16BE(p + k * 2); t += v >= 32 && v < 127 ? String.fromCharCode(v) : '.'; }
    if (!best) best = [];
    best.push([p, t]);
    if (best.length > 8) break;
  }
}
console.log('\n16-Bit-Textkandidaten: ' + (best ? best.length : 0));
if (best) for (const [p, t] of best) console.log('  0x' + (0x06000000 + p).toString(16) + '  "' + t + '"');
