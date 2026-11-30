// r664a.js — Im Buch-State nach Zeigern auf Item-Datensätze suchen
const fs = require('fs');
const d = fs.readFileSync('_work/PROGRAM004.bin');
const wl = fs.readFileSync('_work/buch2_wraml_sw.bin');
const wh = fs.readFileSync('_work/buch2_wramh_sw.bin');
const tab = [];
for (let i = 0; i < 82; i++) tab.push(d.readUInt32BE(0x17a04 + i * 4));
// Zeiger auf Tabelleneintraege oder auf Tabellenanfang
const targets = new Set(tab);
targets.add(0x2a9a04);
const hits = [];
for (const [tag, b, base] of [['H', wh, 0x06000000], ['L', wl, 0x200000]]) {
  for (let p = 0; p + 4 <= b.length; p += 4) {
    const v = b.readUInt32BE(p);
    if (targets.has(v)) hits.push([tag, base + p, v]);
  }
}
console.log('Treffer: ' + hits.length);
for (const [tag, a, v] of hits.slice(0, 40)) console.log('  WRAM-' + tag + ' @0x' + a.toString(16) + ' -> 0x' + v.toString(16));
