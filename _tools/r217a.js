// r217a.js — Baumtabelle des gebauten Programms pruefen
const fs = require('fs');
const { makeFsm } = require('./iso_fs.js');
const TR = makeFsm(fs.readFileSync('_work/de_track1.bin'));
const P4 = TR.readFile('D_SAVIOR/PROGRAM.004');
const T = 0x255DC;
console.log('Konstante @0x256E4: ' + [...P4.slice(0x256E4, 0x256EC)].map(b => b.toString(16).padStart(2, '0')).join(' '));
let zero = [], max = 0, maxCtx = -1, n = 0;
for (let c = 0; c < 132; c++) {
  const off = P4.readUInt16BE(T + c * 2);
  if (!off) { zero.push(c); continue; }
  n++;
  if (off > max) { max = off; maxCtx = c; }
}
const ts = off => 0x2B75DC + off;
console.log('Baeume belegt: ' + n + '   ohne Baum: ' + zero.map(c => '0x' + c.toString(16)).join(','));
console.log('ctx 0x83 -> offset 0x' + P4.readUInt16BE(T + 0x83 * 2).toString(16) + '  (RAM 0x' + ts(P4.readUInt16BE(T + 0x83 * 2)).toString(16) + ')');
console.log('groesster Offset 0x' + max.toString(16) + ' (ctx 0x' + maxCtx.toString(16) + ')  -> RAM 0x' + ts(max).toString(16) + '  = Datei 0x' + (ts(max) - 0x292000).toString(16));
console.log('Baumdaten-Bereich Ende (Datei): 0x' + (0x256E6 + 2247).toString(16) + '  Limit 0x25FC9');
// erster Baum: Leaf-Bereich muss bei 0x256E6 beginnen
const first = P4.readUInt16BE(T).toString(16);
console.log('ctx 0x00 offset 0x' + first + ' -> ts Datei 0x' + (0x255DC + P4.readUInt16BE(T)).toString(16));
