// r220b.js — Umgebung der Treffer anzeigen
const fs = require('fs');
const { makeFsm } = require('./iso_fs.js');
const F = makeFsm(fs.readFileSync('Original_CD/Dark Savior (Europe) (Track 1).bin'));

function dump(path, off, len) {
  const d = F.readFile(path);
  const start = Math.max(0, off - 64);
  const end = Math.min(d.length, off + len);
  console.log('=== ' + path + '  0x' + start.toString(16) + '..0x' + end.toString(16));
  for (let p = start; p < end; p += 16) {
    const row = d.slice(p, Math.min(p + 16, end));
    const hex = [...row].map(b => b.toString(16).padStart(2, '0')).join(' ');
    const asc = [...row].map(b => (b >= 32 && b < 127) ? String.fromCharCode(b) : '.').join('');
    const mark = (p <= off && off < p + 16) ? '  <<<' : '';
    console.log(p.toString(16).padStart(6, '0') + '  ' + hex.padEnd(48) + '  ' + asc + mark);
  }
}
dump('D_SAVIOR/PROGRAM.439', 0x29130, 96);
dump('D_SAVIOR/PROGRAM.439', 0x29054, 96);
dump('D_SAVIOR/PROGRAM.495', 0x18a8, 96);

// Alle druckbaren Sequenzen >= 6 Zeichen in 439/495 auflisten (nur Bereich um Treffer)
for (const [p, lo, hi] of [['D_SAVIOR/PROGRAM.439', 0x28f00, 0x29300], ['D_SAVIOR/PROGRAM.495', 0x1700, 0x1b00]]) {
  const d = F.readFile(p);
  console.log('\n--- Strings in ' + p + ' 0x' + lo.toString(16) + '..0x' + hi.toString(16));
  let s = '';
  for (let i = lo; i < hi; i++) {
    const b = d[i];
    if (b >= 32 && b < 127) s += String.fromCharCode(b);
    else { if (s.length >= 5) console.log('  0x' + (i - s.length).toString(16) + ': ' + JSON.stringify(s)); s = ''; }
  }
  if (s.length >= 5) console.log('  0x' + (hi - s.length).toString(16) + ': ' + JSON.stringify(s));
}
