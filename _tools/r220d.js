// r220d.js — Buch-/Item-Texte in PROGRAM.495 und 501
const fs = require('fs');
const { makeFsm } = require('./iso_fs.js');
const F = makeFsm(fs.readFileSync('Original_CD/Dark Savior (Europe) (Track 1).bin'));

function dump(path, off, before, after) {
  const d = F.readFile(path);
  const start = Math.max(0, off - before), end = Math.min(d.length, off + after);
  console.log('=== ' + path + ' 0x' + start.toString(16) + '..0x' + end.toString(16));
  for (let p = start; p < end; p += 16) {
    const row = d.slice(p, Math.min(p + 16, end));
    const hex = [...row].map(b => b.toString(16).padStart(2, '0')).join(' ');
    const asc = [...row].map(b => (b >= 32 && b < 127) ? String.fromCharCode(b) : '.').join('');
    console.log(p.toString(16).padStart(6, '0') + '  ' + hex.padEnd(48) + '  ' + asc);
  }
}
dump('D_SAVIOR/PROGRAM.495', 0x2420f, 96, 320);
dump('D_SAVIOR/PROGRAM.501', 0x16b10, 96, 200);
