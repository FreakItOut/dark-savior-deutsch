// r348a.js — nach dem Textpuffer im Fehler-RAM suchen (8- und 16-Bit)
const fs = require('fs');
const ram = fs.readFileSync('_work/fehler_ram.bin');
const BASE = 0x200000;
function findAll(buf) {
  const out = [];
  let i = -1;
  while ((i = ram.indexOf(buf, i + 1)) >= 0) out.push(BASE + i);
  return out;
}
const pats = [
  ['8bit Du!', Buffer.from([0x44, 0x75, 0x21])],
  ['16bit BE D u !', Buffer.from([0x00, 0x44, 0x00, 0x75, 0x00, 0x21])],
  ['16bit LE D u !', Buffer.from([0x44, 0x00, 0x75, 0x00, 0x21, 0x00])],
  ['8bit Komm', Buffer.from('Komm', 'latin1')],
  ['16bit BE Komm', Buffer.from([0, 75, 0, 111, 0, 109, 0, 109])],
  ['8bit langsam', Buffer.from('langsam', 'latin1')],
];
for (const [tag, p] of pats) {
  const h = findAll(p);
  console.log(tag + ': ' + h.length + ' Treffer' + (h.length ? '  ' + h.slice(0, 5).map((x) => '0x' + x.toString(16)).join(', ') : ''));
}
// Umlaut-Code 0x5B als 16-Bit?
for (const [tag, p] of [['16bit BE 5B', Buffer.from([0, 0x5b])], ['16bit LE 5B', Buffer.from([0x5b, 0])]]) {
  const h = findAll(p);
  console.log(tag + ': ' + h.length);
}
