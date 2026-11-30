// parse381.js — EU/JP 381-Textzone stride-6 Struktur → Detailliste und Zellcode-Extraktion
const fs = require('fs');
const path = require('path');
const { makeFsm } = require('./iso_fs');
const ROOT = path.resolve(__dirname, '..');
const eu = makeFsm(fs.readFileSync(path.join(ROOT, 'Original_CD', 'Dark Savior (Europe) (Track 1).bin')));
const jp = makeFsm(fs.readFileSync(path.join(ROOT, 'Original_CD_JP', 'Dark Savior (Japan) (Track 1).bin')));

function parseStride6(b, st, en) {
  console.log('== stride-6 Units ==');
  const units = [];
  for (let o = st; o + 15 < en; o += 6) {
    const u = [b[o], b[o+1], b[o+2], b[o+3], b[o+4], b[o+5]];
    units.push({ o, u });
  }
  return units;
}
// EU zone @166746: d2 opcode 08 count, dann pairs
// JP: d2 08 | a6 00 | 47 80 | 7c 00 | cc 05 | 56 06 | b8 00 | 00 01 | 24 80 | 84 00 | 00 05 | ...
// Verschiedenes Muster! Teste stride-4 von 166746/166751 aus
for (const [tag, b, START] of [['EU', eu.readFile('D_SAVIOR/PROGRAM.381'), 166746], ['JP', jp.readFile('D_SAVIOR/PROGRAM.381'), 166746]]) {
  console.log('==== ' + tag);
  const u = parseStride6(b, START, START + 6 * 60);
  u.forEach((x, i) => {
    const s = x.u.map(v => v.toString(16).padStart(2, '0')).join(' ');
    console.log('  i' + i + ' @' + x.o + ': ' + s + (i % 4 === 3 ? '   (group ' + (i / 4 | 0) + ')' : ''));
  });
}
// Neue - höher auflösend
function parseStride4(b, st, n) {
  const out = [];
  for (let o = st; o + 3 < st + n; o += 4) {
    const u = [b[o], b[o+1], b[o+2], b[o+3]];
    out.push({ o, u });
  }
  return out;
}
for (const [tag, b] of [['EU', eu.readFile('D_SAVIOR/PROGRAM.381')], ['JP', jp.readFile('D_SAVIOR/PROGRAM.381')]]) {
  console.log('==== ' + tag + ' (stride 4 ');
  parseStride4(b, 166751, 6 * 28).forEach((x, i) => {
    const s = x.u.map(v => v.toString(16).padStart(2, '0')).join(' ');
    console.log('  i' + i + ' @' + x.o + ': ' + s);
  });
}
