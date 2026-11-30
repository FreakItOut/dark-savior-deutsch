// r722a.js — PROGRAM.506: Code um die Menue-Tabellen-Funktion mit eigenem SH-2-Disassembler
const fs = require('fs');
const { disasm16 } = require('./sh2dis.js');
const d = fs.readFileSync('_work/PROGRAM506.bin');
const BASE = 0x06030000;
function dump(from, to) {
  for (let a = from; a < to; a += 2) {
    const o = a - BASE;
    const w = d.readUInt16BE(o);
    let s;
    try { s = disasm16(w, a, 0); } catch (e) { s = '???'; }
    console.log('  ' + a.toString(16) + ': ' + w.toString(16).padStart(4, '0') + '  ' + s);
  }
}
dump(0x06033c50, 0x06033cb0);
