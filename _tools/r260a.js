// r260a.js — Menue-Tabelle (PROGRAM.506) analysieren: Laengen und Platz
const fs = require('fs');
const { makeFsm } = require('./iso_fs.js');
const EU = makeFsm(fs.readFileSync('Original_CD/Dark Savior (Europe) (Track 1).bin'));
const d = EU.readFile('D_SAVIOR/PROGRAM.506');
function parse(d) {
  const out = [];
  let p = 0x24d04;
  for (;;) {
    if (d.readUInt16BE(p) === 0xffff) break;
    const L = d.readUInt16BE(p);
    if (L < 2 || L > 300 || (L & 1)) throw new Error('L=0x' + L.toString(16) + ' @0x' + p.toString(16));
    let s = '', codes = [];
    for (let k = 0; k < L; k += 2) {
      const hi = d[p + 2 + k], c = d[p + 2 + k + 1];
      if (hi !== 0) throw new Error('hi!=0 @0x' + (p + 2 + k).toString(16));
      s += (c >= 0x20 && c < 0x7f) ? String.fromCharCode(c) : '\u0000' + c.toString(16);
    }
    if (d.readUInt16BE(p + 2 + L) !== 0) throw new Error('kein Terminator @0x' + p.toString(16));
    out.push({ off: p, chars: L / 2, s });
    p += 2 + L + 2;
  }
  return { list: out, end: p };
}
const r = parse(d);
console.log('Eintraege: ' + r.list.length + '  Tabellenende 0x' + r.end.toString(16));
let total = 0;
for (const e of r.list) { total += e.chars; console.log('  ' + String(e.chars).padStart(3) + '  ' + JSON.stringify(e.s)); }
console.log('Zeichen gesamt: ' + total);
console.log('Platz bis 0x2545C: ' + (0x2545c - 0x24d04) + ' B = ' + ((0x2545c - 0x24d04 - r.list.length * 4) / 2) + ' Zeichen');
