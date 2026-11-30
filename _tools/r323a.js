// r323a.js — Woerterbuch-Encoding pruefen und laden
const fs = require('fs');
const p = 'C:/Program Files/LibreOffice/share/extensions/dict-de/de_DE_frami.dic';
const raw = fs.readFileSync(p);
for (const [name, enc] of [['latin1', 'latin1'], ['utf8', 'utf8']]) {
  const t = raw.toString(enc);
  const has = (w) => t.includes(w);
  // in latin1-Dekodierung ist 'ü' ggf. 0xFC -> als latin1-String
  console.log(name + ': "fuer"=' + has('fuer') + '  "für"(utf8-zeichen)=' + has('für') + '  "Körper"(utf8)=' + has('Körper'));
}
// Rohbytes: suche 66 fc 72 (für in latin1)
const needle = Buffer.from([0x66, 0xfc, 0x72]);
console.log('Rohbytes 66 fc 72 vorhanden: ' + (raw.indexOf(needle) >= 0));
const needle2 = Buffer.from('für', 'utf8');
console.log('Rohbytes fuer UTF-8 "für": ' + (raw.indexOf(needle2) >= 0));
console.log('Byte 0xfc im File: ' + (raw.includes(0xfc)));
