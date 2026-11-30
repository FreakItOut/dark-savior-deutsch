// r160w.js — Ladebasis von PROGRAM.004 im WRAM-L-Dump finden
const fs = require('fs');
const { makeFsm } = require('./iso_fs.js');
const EU = makeFsm(fs.readFileSync('Original_CD/Dark Savior (Europe) (Track 1).bin'));
const p4 = EU.readFile('D_SAVIOR/PROGRAM.004');
const ss = fs.readFileSync('C:/Users/FreakItOut/AppData/Roaming/YabaSanshiro/MK-81304_003.yss');
const u32 = o => ss.readUInt32LE(o);
const blocks = []; let off = 20;
while (off + 12 <= ss.length) {
  const tag = ss.slice(off, off + 4).toString('latin1');
  const size = u32(off + 8);
  if (size === 0 || size > 0x900000 || off + 12 + size > ss.length) break;
  blocks.push({ tag, data: off + 12 }); off += 12 + size;
}
const O = blocks.find(b => b.tag === 'OTHR');
const WL = O.data + 0x110000;
// Muster: PROGRAM.004 @0x38D4, 48 Bytes, einmal roh und einmal wortgetauscht
function pat(off, n, swap) {
  const out = Buffer.alloc(n);
  for (let i = 0; i < n; i += 2) {
    if (swap) { out[i] = p4[off + i + 1]; out[i + 1] = p4[off + i]; }
    else { out[i] = p4[off + i]; out[i + 1] = p4[off + i + 1]; }
  }
  return out;
}
for (const swap of [true, false]) {
  const pats = [0x38D4, 0x3800, 0x1AC0, 0x3E08].map(o => pat(o, 0x30, swap));
  console.log('--- Worttausch=' + swap + ' ---');
  for (const p of pats) {
    const idx = ss.indexOf(p, WL);
    if (idx >= 0) {
      const ramAddr = 0x00200000 + (idx - WL);
      console.log('  Muster gefunden @ WRAM-L 0x' + ramAddr.toString(16));
    } else console.log('  Muster nicht gefunden');
  }
}
// Direkt: liegt am Ende von WL ein Programm? Suche nach dem Header-Muster (Zeiger 0x290000-Bereich)
console.log('--- Suche PROGRAM.004-Kopfzeiger 0x002922CC im Dump ---');
const needle = Buffer.from([0x22, 0x29, 0x00, 0x00]); // wortgetauscht
let i2 = ss.indexOf(needle, WL);
while (i2 >= 0 && i2 < WL + 0x100000) { console.log('  @WRAM-L 0x' + (0x200000 + i2 - WL).toString(16)); i2 = ss.indexOf(needle, i2 + 1); }
const needle2 = Buffer.from([0x00, 0x00, 0x29, 0x22]);
i2 = ss.indexOf(needle2, WL);
while (i2 >= 0 && i2 < WL + 0x100000) { console.log('  (roh) @WRAM-L 0x' + (0x200000 + i2 - WL).toString(16)); i2 = ss.indexOf(needle2, i2 + 1); }
