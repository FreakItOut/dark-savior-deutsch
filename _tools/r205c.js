// r205c.js — Kandidaten fuer eine 8x8-Fonttabelle finden (blank + 26 Glyphen)
const fs = require('fs');
const { makeFsm } = require('./iso_fs.js');
const EU = makeFsm(fs.readFileSync('Original_CD/Dark Savior (Europe) (Track 1).bin'));
const files = process.argv.slice(2);
const ink = (B, o) => { let n = 0; for (let k = 0; k < 8; k++) for (let b = 0; b < 8; b++) if ((B[o + k] >> b) & 1) n++; return n; };
for (const name of files) {
  const B = EU.readFile(name);
  const out = [];
  for (let o = 0; o + 8 * 27 <= B.length; o += 8) {
    if (ink(B, o) !== 0) continue;          // Leerzeichen
    let ok = true;
    for (let g = 1; g <= 26; g++) { const n = ink(B, o + g * 8); if (n < 3 || n > 40) { ok = false; break; } }
    if (!ok) continue;
    // 27. Glyph darf nicht wieder ein Buchstabe sein (Ende der Tabelle)
    out.push(o);
  }
  if (out.length) {
    console.log('=== ' + name + ': ' + out.length + ' Kandidaten');
    for (const o of out.slice(0, 6)) console.log('   0x' + o.toString(16));
  } else console.log('=== ' + name + ': keine Kandidaten');
}
