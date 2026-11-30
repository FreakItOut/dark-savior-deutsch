// ssregs2.js — Die Register +0x60..+0x124: der Scroll + die Linien-Tabellen
const fs = require('fs');
const ss = fs.readFileSync('C:/Users/FreakItOut/AppData/Roaming/YabaSanshiro/MK-81304_001.yss');
const D = 0x1c7bd6 + 12; // der Daten-Anfang
const r16 = k => ss[D + k] | (ss[D + k + 1] << 8);
const r32 = k => ss.readUInt32LE(D + k);

for (let o = 0x60; o < 0x124; o += 16) {
  let h = '';
  for (let k = o; k < o + 16 && k < 0x124; k += 2) h += r16(k).toString(16).padStart(4, '0') + ' ';
  console.log('+' + o.toString(16).padStart(3) + ': ' + h);
}
console.log('\nSCXIN0 = 0x' + r16(0x6E).toString(16) + '  SCYIN0 = 0x' + r16(0x72).toString(16));
console.log('SCXIN1 = 0x' + r16(0x7E).toString(16) + '  SCYIN1 = 0x' + r16(0x82).toString(16));
console.log('LSTA0 = 0x' + r32(0x9E).toString(16) + '  LSTA1 = 0x' + r32(0xA2).toString(16));
console.log('BKTAU = 0x' + r16(0xAA).toString(16) + '  BKTAL = 0x' + r16(0xAC).toString(16));
console.log('LCTA = 0x' + r32(0xA6).toString(16));
