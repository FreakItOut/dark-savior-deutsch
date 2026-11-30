// r302a.js — Test-Track pruefen: 507/0 dekodieren
const fs = require('fs');
const { makeFsm } = require('./iso_fs.js');
const { makeCodec } = require('./codec.js');
const { toText } = require('./text.js');
const F = makeFsm(fs.readFileSync('Umlauttest/Dark Savior (Umlauttest) (Track 1).bin'));
const P4 = F.readFile('D_SAVIOR/PROGRAM.004');
const B = F.readFile('D_SAVIOR/PROGRAM.507');
const k = makeCodec(P4, B);
const L = k.entries(B);
for (const i of [0, 1, 124]) {
  const e = L[i];
  console.log('507/' + i + ' L=' + e.len + ': ' + JSON.stringify(toText(k.decode(0x2B9000 + e.off, e.len * 8).out)));
}
console.log('Terminator @0x256E4: 0x' + P4.readUInt16BE(0x256E4).toString(16));
