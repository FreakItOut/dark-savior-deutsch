// r621a.js - Komplette 288-B-Icons im Save-State suchen -> VRAM-Lage der Buch-Grafik
const fs = require('fs');
const eu = fs.readFileSync('_work/PROGRAM004.bin');
const ss = fs.readFileSync('C:/Users/FreakItOut/AppData/Roaming/YabaSanshiro/MK-81304_007.yss');
function find(off, len) {
  const pat = eu.subarray(off, off + len);
  const hits = [];
  let i = -1;
  while ((i = ss.indexOf(pat, i + 1)) >= 0) { hits.push(i); if (hits.length > 5) break; }
  return hits;
}
const ptrs = [];
for (let i = 0; i < 82; i++) ptrs.push(eu.readUInt32BE(0x17a04 + i * 4) - 0x292000);
for (let i = 1; i <= 43; i++) {
  const hits = find(ptrs[i], 288);
  console.log('Icon[' + i + '] Datei 0x' + ptrs[i].toString(16) + ': ' + (hits.map((x) => 'State-0x' + x.toString(16) + ' (VDP1-rel 0x' + (x - 0x107b96).toString(16) + ')').join(', ') || '-'));
}
