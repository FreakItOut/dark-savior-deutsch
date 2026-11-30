// r656a.js — Save State: 16-Bit-Text (Blue/Myster/Rose) in WRAM suchen
const fs = require('fs');
const wh = fs.readFileSync('_work/buch2_wramh_sw.bin');
const wl = fs.readFileSync('_work/buch2_wraml_sw.bin');
function pat(s, le) {
  const b = [];
  for (const ch of s) { const c = ch.charCodeAt(0); if (le) b.push(c & 255, c >> 8); else b.push(c >> 8, c & 255); }
  return Buffer.from(b);
}
for (const w of ['Blue', 'Myster', 'Rose', 'Lavian', 'GARIAN', 'ATTACK', 'Warrior']) {
  for (const le of [false, true]) {
    for (const [tag, b] of [['H', wh], ['L', wl]]) {
      const i = b.indexOf(pat(w, le));
      if (i >= 0) console.log(w + ' ' + (le ? 'LE' : 'BE') + ' in WRAM-' + tag + ' @0x' + (tag === 'H' ? 0x06000000 + i : 0x200000 + i).toString(16));
    }
  }
}
// auch 8-Bit
for (const w of ['Blue', 'Myster', 'Rose', 'GARIAN', 'ATTACK']) {
  const n = Buffer.from(w, 'latin1');
  for (const [tag, b] of [['H', wh], ['L', wl]]) {
    const i = b.indexOf(n);
    if (i >= 0) console.log(w + ' ASCII in WRAM-' + tag + ' @0x' + (tag === 'H' ? 0x06000000 + i : 0x200000 + i).toString(16));
  }
}
console.log('fertig');
