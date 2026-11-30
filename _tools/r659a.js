// r659a.js — 0BOOT 0x9D40: moegliche zweite Baumtabelle untersuchen
const fs = require('fs');
const boot = fs.readFileSync('_work/0BOOT_eu.bin');
console.log('0x9D20..0x9E00:');
for (let p = 0x9d20; p < 0x9e00; p += 16) {
  let h = '', s = '';
  for (let k = 0; k < 16; k++) { const v = boot[p + k]; h += v.toString(16).padStart(2, '0') + ' '; s += v >= 32 && v < 127 ? String.fromCharCode(v) : '.'; }
  console.log('  0x' + p.toString(16) + '  ' + h + ' ' + s);
}
console.log('\nWerte ab 0x9D40 (u16):');
const vals = [];
for (let i = 0; i < 131; i++) vals.push(boot.readUInt16BE(0x9d40 + i * 2));
console.log('  ' + vals.slice(0, 20).map((v) => '0x' + v.toString(16)).join(' '));
console.log('  ...');
console.log('  ' + vals.slice(-10).map((v) => '0x' + v.toString(16)).join(' '));
// ASCII in der Naehe?
let asc = 0;
for (let p = 0x9d40; p < 0x9d40 + 0x2000; p++) if ((boot[p] >= 32 && boot[p] < 127)) asc++;
console.log('\nASCII-Anteil 0x9D40..0xBD40: ' + (100 * asc / 0x2000).toFixed(1) + '%');
