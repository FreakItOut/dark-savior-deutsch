// r401a.js — Breitentabelle der gebauten Disc pruefen
const fs = require('fs');
const { makeFsm } = require('./iso_fs.js');
const F = makeFsm(fs.readFileSync('Deutsch_Patch/Dark Savior (Deutsch) (Track 1).bin'));
const P4 = F.readFile('D_SAVIOR/PROGRAM.004');
const T = [
  { name: '8x12', table: 0x15bdc, first: 0x21 },
  { name: '8x15', table: 0x16207, first: 0x21 },
];
for (const t of T) {
  const w = (code) => P4[t.table + (code - t.first)];
  console.log(t.name + ':');
  for (const [label, code, base] of [['ä', 0x5b, 0x61], ['ö', 0x5c, 0x6f], ['ü', 0x5d, 0x75], ['ß', 0x5e, 0x73], ['Ä', 0x5f, 0x41], ['Ö', 0x60, 0x4f], ['Ü', 0x7b, 0x55]]) {
    console.log('  ' + label + ' (0x' + code.toString(16) + ') Breite ' + w(code) + '   Grundbuchstabe ' + String.fromCharCode(base) + ' = ' + w(base));
  }
}
