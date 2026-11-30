// r263a.js — CS2-Block (CD-Puffer) nach Item-Texten durchsuchen
const fs = require('fs');
const ss = fs.readFileSync('C:/Users/FreakItOut/AppData/Roaming/YabaSanshiro/MK-81304_005.yss');
const start = 0x30, size = 0x7e169;
const cs2 = ss.slice(start, start + size);
fs.writeFileSync('_work/ss5_cs2.bin', cs2);
console.log('CS2: ' + cs2.length + ' B');
const sw = Buffer.from(cs2);
for (let i = 0; i + 1 < sw.length; i += 2) { const t = sw[i]; sw[i] = sw[i + 1]; sw[i + 1] = t; }
function findIn(buf, name, needle) {
  const hits = [];
  let i = -1;
  while ((i = buf.indexOf(needle, i + 1)) >= 0) { hits.push('0x' + i.toString(16)); if (hits.length > 4) break; }
  console.log('  ' + name + ': ' + (hits.join(', ') || '-'));
}
for (const [tag, buf] of [['roh', cs2], ['geswappt', sw]]) {
  console.log('== ' + tag);
  findIn(buf, 'ASCII Rose', Buffer.from('Rose', 'latin1'));
  findIn(buf, 'ASCII Mysterious', Buffer.from('Mysterious', 'latin1'));
  findIn(buf, '16bit Rose', Buffer.from([0, 82, 0, 111, 0, 115, 0, 101]));
  findIn(buf, '16bit Mysterious', Buffer.from([0, 77, 0, 121, 0, 115, 0, 116]));
}
