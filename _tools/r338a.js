// r338a.js — Menue-Tabelle der fertigen Disc korrekt lesen (Laenge = Bytes)
const fs = require('fs');
const { makeFsm } = require('./iso_fs.js');
const FILE = process.argv[2] || 'Deutsch_Patch/Dark Savior (Deutsch) (Track 1).bin';
const F = makeFsm(fs.readFileSync(FILE));
const d = F.readFile('D_SAVIOR/PROGRAM.506');
const keyOf = (c) => (c >= 0x20 && c < 0x7f ? String.fromCharCode(c) : '{' + c.toString(16).padStart(2, '0') + '}');
let p = 0x24d04;
const out = [];
for (;;) {
  if (d.readUInt16BE(p) === 0xffff) break;
  const L = d.readUInt16BE(p);
  let s = '';
  for (let k = 0; k < L; k += 2) s += keyOf(d[p + 2 + k + 1]);
  out.push(s);
  p += 2 + L + 2;
}
console.log('Eintraege: ' + out.length + '  Ende: 0x' + p.toString(16) + '  erwartet: 0x2543e');
console.log(out.map((s, i) => i + ': ' + s).join('\n'));
