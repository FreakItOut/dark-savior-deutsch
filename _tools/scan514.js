// scan514.js — PROGRAM.514 und 515 EU: Blockweise (512 B) Klassifikation nach
// Textwahrscheinlichkeit: Anteil Bytes in 0x20-0x7E, 0xA0-0xDF (SJIS-Kana?), 0x00, >=0x80.
// Aude: Wo hat die_palette die TEXT-Cluster? Danach Head-Dump der Top-Textblöcke.
const fs = require('fs');
const path = require('path');
const { makeFsm } = require('./iso_fs');
const ROOT = path.resolve(__dirname, '..');
const euFsm = makeFsm(fs.readFileSync(path.join(ROOT, 'Original_CD', 'Dark Savior (Europe) (Track 1).bin')));
const file = process.argv[2] || 'D_SAVIOR/PROGRAM.514';
const buf = euFsm.readFile(file);
console.log('== ' + file + ' len=' + buf.length + ' Blockweise (512 B) Klassifikation ==');
const rows = [];
for (let s = 0; s + 512 <= buf.length; s += 512) {
  const cnt = { zero: 0, printable: 0, kana: 0, high: 0 };
  for (let i = s; i < s + 512; i++) {
    const v = buf[i];
    if (v === 0) cnt.zero++;
    else if (v >= 0x20 && v <= 0x7e) cnt.printable++;
    else if (v >= 0xa0 && v <= 0xdf) cnt.kana++;
    else if (v >= 0x80) cnt.high++;
  }
  rows.push({ s, ...cnt });
}
rows.sort((a, b) => b.printable - a.printable);
console.log('Top-Blöcke (printable-Anteil):');
for (const r of rows.slice(0, 12)) {
  console.log(`  @${r.s}  printable=${r.printable} kana=${r.kana} zero=${r.zero} high=${r.high}`);
  // Hexdump der ersten 80 B des Blocks
  for (let i = 0; i < 80; i += 16) {
    const b = buf.slice(r.s + i, r.s + i + 16);
    const h = [...b].map(v => v.toString(16).padStart(2, '0')).join(' ');
    const a = [...b].map(v => (v >= 32 && v < 127) ? String.fromCharCode(v) : '.').join('');
    console.log('     ' + String(r.s + i).padStart(7), h.padEnd(48), ' ', a);
  }
}
