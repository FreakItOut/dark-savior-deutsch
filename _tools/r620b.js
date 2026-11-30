// r620b.js - Save-State nach Buch-Daten absuchen (Korrektur: Datei-Offsets)
const fs = require('fs');
const eu = fs.readFileSync('_work/PROGRAM004.bin');
const ss = fs.readFileSync('C:/Users/FreakItOut/AppData/Roaming/YabaSanshiro/MK-81304_007.yss');
function findPattern(buf, off, len, label) {
  const pat = eu.subarray(off, off + len);
  const hits = [];
  let i = -1;
  while ((i = buf.indexOf(pat, i + 1)) >= 0) { hits.push(i); if (hits.length > 6) break; }
  console.log(label + ' [' + [...pat.subarray(0, 8)].map((x) => x.toString(16)).join(' ') + '...]: ' + (hits.map((x) => '0x' + x.toString(16)).join(', ') || '-'));
}
findPattern(ss, 0x17b6c, 32, 'Icon1-Tile0');
findPattern(ss, 0x17b90, 32, 'Icon1-Tile~9');
findPattern(ss, 0x1b9ba, 40, 'Datensatz63-Kopf');
findPattern(ss, 0x1b9bc, 32, 'Datensatz63-Payload');
findPattern(ss, 0x1ad0c, 40, 'Datensatz54-Kopf');
findPattern(ss, 0x17a04, 40, 'Tabellenkopf');
