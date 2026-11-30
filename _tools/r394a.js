// r394a.js — VDP1-Block ansehen (Text als Sprites?)
const fs = require('fs');
const ss = fs.readFileSync('C:/Users/FreakItOut/AppData/Roaming/YabaSanshiro/fehler.yss');
const i = ss.indexOf(Buffer.from('VDP1'));
console.log('VDP1-Tag bei 0x' + i.toString(16));
console.log('Umgebung:');
for (let p = i - 16; p < i + 64; p += 16) {
  let h = '', s = '';
  for (let k = 0; k < 16; k++) { const v = ss[p + k]; h += v.toString(16).padStart(2, '0') + ' '; s += v >= 32 && v < 127 ? String.fromCharCode(v) : '.'; }
  console.log('  0x' + p.toString(16) + '  ' + h + ' ' + s);
}
// Groesse steht wahrscheinlich als u32 vor dem Tag
const size = ss.readUInt32BE(i - 4);
console.log('Groesse laut Feld davor: 0x' + size.toString(16) + ' = ' + size);
// Nach dem Tag folgen Nutzdaten
const start = i + 4;
console.log('Erste 64 Bytes Nutzdaten:');
for (let p = start; p < start + 64; p += 16) {
  let h = '', s = '';
  for (let k = 0; k < 16; k++) { const v = ss[p + k]; h += v.toString(16).padStart(2, '0') + ' '; s += v >= 32 && v < 127 ? String.fromCharCode(v) : '.'; }
  console.log('  0x' + p.toString(16) + '  ' + h + ' ' + s);
}
