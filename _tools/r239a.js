// r239a.js — YSS-Save-State-Struktur zerlegen
const fs = require('fs');
const b = fs.readFileSync('C:/Users/FreakItOut/AppData/Roaming/YabaSanshiro/MK-81304_005.yss');
console.log('Gesamt ' + b.length + ' (' + b.length.toString(16) + ')');
let off = 0x14;
const ids = [];
for (let guard = 0; guard < 200 && off + 12 <= b.length; guard++) {
  const id = b.slice(off, off + 4).toString('latin1');
  const a = b.readUInt32BE(off + 4);
  const c = b.readUInt32BE(off + 8);
  if (!/^[\x20-\x7e]{4}$/.test(id)) { ids.push('  STOP @0x' + off.toString(16) + ' id=' + JSON.stringify(id)); break; }
  ids.push('0x' + off.toString(16) + '  "' + id + '"  a=' + a + '  c=' + c);
  off += 12 + c;
}
console.log(ids.join('\n'));
console.log('Ende bei 0x' + off.toString(16) + ' / Datei 0x' + b.length.toString(16));
