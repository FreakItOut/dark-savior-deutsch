// r610a.js - letzte Eintraege der 82er-Tabelle + Umfeld nach Datensatz 81
const fs = require('fs');
const eu = fs.readFileSync('_work/PROGRAM004.bin');
const fr = fs.readFileSync('_work/fr_PROGRAM004.bin');
const BASE = 0x292000;
for (let i = 70; i <= 81; i++) {
  const p = eu.readUInt32BE(0x17a04 + i * 4);
  const off = p - BASE;
  const nxt = i < 81 ? eu.readUInt32BE(0x17a04 + (i + 1) * 4) - BASE : null;
  const u16 = eu.readUInt16BE(off);
  const u16b = eu.readUInt16BE(off + 2);
  let diff = 0;
  const span = nxt ? nxt - off : 0;
  if (span) for (let k = 0; k < span; k++) if (eu[off + k] !== fr[off + k]) diff++;
  console.log('[' + i + '] Datei 0x' + off.toString(16) + '  u16=0x' + u16.toString(16) + ' (' + u16 + ')  u16b=0x' + u16b.toString(16) + '  naechster=' + (nxt ? '0x' + nxt.toString(16) : '-') + '  span=' + span + '  diff=' + diff);
}
console.log('\n--- Rohdump ab 0x1FFC0 ---');
for (let p = 0x1ffc0; p < 0x20100; p += 16) {
  let h = '', s = '';
  for (let k = 0; k < 16; k++) { const v = eu[p + k]; h += v.toString(16).padStart(2, '0') + ' '; s += v >= 32 && v < 127 ? String.fromCharCode(v) : '.'; }
  console.log('  ' + p.toString(16) + '  ' + h + ' ' + s);
}
