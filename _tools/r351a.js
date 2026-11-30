// r351a.js — mit korrekter RAM-Basis 0x0F0000 arbeiten und Struktur finden
const fs = require('fs');
const ram = fs.readFileSync('_work/fehler_ram.bin');
const BASE = 0x0f0000;
function u32(o) { return ram.readUInt32BE(o); }
// Zeiger auf Baumtabelle 0x2B75DC suchen
const TABLE = 0x2b75dc;
const pat = Buffer.alloc(4); pat.writeUInt32BE(TABLE);
const hits = [];
let i = -1;
while ((i = ram.indexOf(pat, i + 1)) >= 0) hits.push(i);
console.log('Zeiger auf 0x2B75DC: ' + hits.length);
function dump(p, n) {
  for (let q = p; q < p + n; q += 16) {
    let h = '', s = '';
    for (let k = 0; k < 16; k++) { const v = ram[q + k]; h += (v === undefined ? '??' : v.toString(16).padStart(2, '0')) + ' '; s += v >= 32 && v < 127 ? String.fromCharCode(v) : '.'; }
    console.log('  RAM 0x' + (BASE + q).toString(16) + '  ' + h + ' ' + s);
  }
}
for (const h of hits.slice(0, 6)) {
  console.log('\n-- Struktur bei Datei 0x' + h.toString(16) + ' (RAM 0x' + (BASE + h).toString(16) + ')');
  dump(h - 8, 80);
}
// Programm.004 im RAM pruefen
const { makeFsm } = require('./iso_fs.js');
const DE = makeFsm(fs.readFileSync('Deutsch_Patch/Dark Savior (Deutsch) (Track 1).bin'));
const P4 = DE.readFile('D_SAVIOR/PROGRAM.004');
const p4ram = 0x292000 - BASE;
let diff = 0;
for (let k = 0; k < Math.min(P4.length, ram.length - p4ram); k++) if (ram[p4ram + k] !== P4[k]) diff++;
console.log('\nPROGRAM.004 im RAM: ' + P4.length + ' B, Abweichungen zur Disc: ' + diff);
