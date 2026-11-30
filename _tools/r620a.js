// r620a.js - Save-State nach Buch-Daten absuchen (Rohkacheln + komprimierte Saetze)
const fs = require('fs');
const eu = fs.readFileSync('_work/PROGRAM004.bin');
const B = 0x292000;
const ss = fs.readFileSync('C:/Users/FreakItOut/AppData/Roaming/YabaSanshiro/MK-81304_007.yss');
function findPattern(buf, pat, label) {
  const hits = [];
  let i = -1;
  while ((i = buf.indexOf(pat, i + 1)) >= 0) { hits.push(i); if (hits.length > 8) break; }
  console.log(label + ': ' + (hits.map((x) => '0x' + x.toString(16)).join(', ') || '-'));
}
// Kachel des ersten Icons (Datensatz 1 @0x2A9B6C)
findPattern(ss, eu.subarray(0x17b6c - B, 0x17b6c - B + 32), 'Icon1-Tile0 (32 B)');
// markante 40 Bytes aus Datensatz 63 (komprimiert)
findPattern(ss, eu.subarray(0x1b9ba - B, 0x1b9ba - B + 40), 'Datensatz63-Kopf (40 B)');
findPattern(ss, eu.subarray(0x1b9ba - B + 2, 0x1b9ba - B + 34), 'Datensatz63-Payload (32 B)');
// Datensatz 54 (0x1AD0C) Payload
findPattern(ss, eu.subarray(0x1ad0c - B, 0x1ad0c - B + 40), 'Datensatz54-Kopf (40 B)');
// Tabellenkopf 0x17A04
findPattern(ss, eu.subarray(0x17a04 - B, 0x17a04 - B + 40), 'Tabellenkopf 0x2A9A04 (40 B)');
// OTHR / VDP1 Tags
for (const tag of ['OTHR', 'VDP1', 'VDP2', 'CRAM', 'BUP ']) {
  let i = -1, c = 0, first = -1;
  while ((i = ss.indexOf(Buffer.from(tag), i + 1)) >= 0) { if (first < 0) first = i; c++; if (c > 3) break; }
  console.log('Tag "' + tag + '": ' + c + ' Treffer, erster @0x' + (first >= 0 ? first.toString(16) : '-'));
}
