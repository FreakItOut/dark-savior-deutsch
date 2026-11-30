// r359a.js — Hat der FR-Patch die Baumtabelle/Baeume geaendert?
const fs = require('fs');
const { makeFsm } = require('./iso_fs.js');
const EU = makeFsm(fs.readFileSync('Original_CD/Dark Savior (Europe) (Track 1).bin'));
const eu = EU.readFile('D_SAVIOR/PROGRAM.004');
const fr = fs.readFileSync('_work/fr_PROGRAM004.bin');
console.log('EU=' + eu.length + ' FR=' + fr.length);
function regions(a, b, from, to, tag) {
  let n = 0, first = -1, last = -1;
  for (let i = from; i < to; i++) if (a[i] !== b[i]) { n++; if (first < 0) first = i; last = i; }
  console.log(tag + ' 0x' + from.toString(16) + '..0x' + to.toString(16) + ': ' + n + ' Bytes geaendert' + (first >= 0 ? ' (0x' + first.toString(16) + '..0x' + last.toString(16) + ')' : ''));
}
regions(eu, fr, 0x255dc, 0x25700, 'Baumtabelle+Beginn Baumdaten');
regions(eu, fr, 0x25700, 0x25fc9, 'Baumdaten');
regions(eu, fr, 0x25fc9, 0x27000, 'Gap nach Baumdaten');
regions(eu, fr, 0x15774, 0x15802, '8x12-Font Anfang');
// Baumtabelle des FR lesen und mit EU vergleichen
function offsets(buf) {
  const out = [];
  for (let c = 0; c < 132; c++) out.push(buf.readUInt16BE(0x255dc + c * 2));
  return out;
}
const oe = offsets(eu), of = offsets(fr);
let same = 0, diff = 0;
const diffs = [];
for (let c = 0; c < 132; c++) {
  if (oe[c] === of[c]) same++; else { diff++; if (diffs.length < 12) diffs.push(c + ': 0x' + oe[c].toString(16) + ' -> 0x' + of[c].toString(16)); }
}
console.log('Baumtabellen-Offsets gleich: ' + same + ', anders: ' + diff);
for (const d of diffs) console.log('  Kontext ' + d);
// Terminator
console.log('Terminator EU=0x' + eu.readUInt16BE(0x256e4).toString(16) + ' FR=0x' + fr.readUInt16BE(0x256e4).toString(16));
