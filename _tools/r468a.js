// r468a.js — YSS-Blockstruktur verstehen: Umfeld der Tags
const fs = require('fs');
const ss = fs.readFileSync('C:/Users/FreakItOut/AppData/Roaming/YabaSanshiro/MK-81304_007.yss');
const tags = ['CART', 'SCSP', 'SMPC', 'VDP1', 'VDP2', 'OTHR'];
for (const t of tags) {
  const i = ss.indexOf(Buffer.from(t));
  let h = '';
  for (let p = i - 16; p < i + 16; p++) h += ss[p].toString(16).padStart(2, '0') + ' ';
  console.log(t.padEnd(5) + ' @0x' + i.toString(16) + '  ' + h);
}
console.log('\nHeader:');
let h = '';
for (let p = 0; p < 0x80; p++) h += ss[p].toString(16).padStart(2, '0') + ' ';
console.log(h);
