// r239c.js — OTHR-Block (Arbeitsspeicher) untersuchen
const fs = require('fs');
const { makeFsm } = require('./iso_fs.js');
const ss = fs.readFileSync('C:/Users/FreakItOut/AppData/Roaming/YabaSanshiro/MK-81304_005.yss');
const start = 0x248d1a, size = 0x26282c;
const ram = ss.slice(start, start + size);
fs.writeFileSync('_work/ss5_othr.bin', ram);
console.log('OTHR: ' + ram.length + ' B, Datei 0x' + start.toString(16));
const F = makeFsm(fs.readFileSync('Deutsch_Patch/Dark Savior (Deutsch) (Track 1).bin'));
const B = F.readFile('D_SAVIOR/PROGRAM.507');
const P4 = F.readFile('D_SAVIOR/PROGRAM.004');
for (const [name, buf, offs] of [['507', B, [0x2000, 0x3000, 0x8000, 0x10000]], ['004', P4, [0x256e4, 0x30000, 0x10000]]]) {
  for (const o of offs) {
    const i = ram.indexOf(buf.slice(o, o + 32));
    console.log(name + '@0x' + o.toString(16) + ': ' + (i >= 0 ? 'RAM 0x' + (0x200000 + i).toString(16) + ' (Block 0x' + i.toString(16) + ')' : '-'));
  }
}
// ASCII-Suche
function findAscii(needle) {
  const hits = [];
  const n = Buffer.from(needle, 'latin1');
  let i = -1;
  while ((i = ram.indexOf(n, i + 1)) >= 0) hits.push('0x' + i.toString(16));
  return hits;
}
for (const t of ['Rose', 'Mysterious', 'Lavian', 'Blue', 'DATA', 'ITEM', 'POINT']) {
  console.log(t + ': ' + (findAscii(t).slice(0, 5).join(', ') || '-'));
}
