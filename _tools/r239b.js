// r239b.js — YSS-Struktur (Little-Endian)
const fs = require('fs');
const b = fs.readFileSync('C:/Users/FreakItOut/AppData/Roaming/YabaSanshiro/MK-81304_005.yss');
let off = 0x14;
const lines = [];
for (let guard = 0; guard < 300 && off + 12 <= b.length; guard++) {
  const id = b.slice(off, off + 4).toString('latin1');
  const a = b.readUInt32LE(off + 4);
  const c = b.readUInt32LE(off + 8);
  if (!/^[\x20-\x7e]{4}$/.test(id) || c > b.length) { lines.push('  STOP @0x' + off.toString(16) + ' id=' + JSON.stringify(id) + ' a=' + a + ' c=' + c); break; }
  lines.push('0x' + off.toString(16).padStart(6, '0') + '  "' + id + '"  ver=' + a + '  size=' + c + ' (0x' + c.toString(16) + ')');
  off += 12 + c;
}
console.log(lines.join('\n'));
console.log('Ende 0x' + off.toString(16) + ' / Datei 0x' + b.length.toString(16));
