// sslayout.js — Die OTHR-Layout-Zuordnung per Pointer-Dichte
const fs = require('fs');
const ss = fs.readFileSync('C:/Users/FreakItOut/AppData/Roaming/YabaSanshiro/MK-81304_000.yss');
const OTHR_DATA = 0x248d1a;
const othr = ss.slice(OTHR_DATA, OTHR_DATA + 0x220000);

// Per 8-kB-Fenster: die Anzahl der u32 (LE, 4-aligned) im WRAM-H/WRAM-L/Stack-Range
const WIN = 8192;
console.log('Off   | HPtr | LPtr | Hinweis');
console.log('------+------+------|--------');
for (let off = 0; off + WIN <= 0x220000; off += WIN) {
  let h = 0, l = 0;
  for (let k = off; k + 4 <= off + WIN; k += 4) {
    const v = othr.readUInt32LE(k);
    if (v >= 0x06000000 && v < 0x06100000) h++;
    else if (v >= 0x00200000 && v < 0x00300000) l++;
  }
  const mb = (off / 1024).toFixed(0).padStart(4);
  if (h > 20 || l > 20) console.log(mb + ' kB | ' + h.toString().padStart(4) + ' | ' + l.toString().padStart(4) + ' |');
}

// Die Stack-Spitze: OTHR+0xfe000-Bereich = wenn WRAM-H @+0x10000: 0x060fe174 = OTHR+0x10e174
console.log('\n=== Die Stack-Tests (die Kandidaten für 0x060fe174): ===');
for (const X of [0x8000, 0x10000, 0x20000]) {
  const fo = X + 0xfe174;
  let h = '';
  for (let k = fo; k < fo + 32; k++) h += othr[k].toString(16).padStart(2, '0') + ' ';
  console.log('  X=0x' + X.toString(16) + ' → OTHR+0x' + fo.toString(16) + ': ' + h);
}
// Die Dump-Ausgabe: der wahrscheinliche Stack (X=0x10000) @0x10e140
function dump(off, n, label) {
  console.log('\n' + label + ' (OTHR+0x' + off.toString(16) + '):');
  for (let o = off; o < off + n; o += 16) {
    let h = '', a = '';
    for (let k = o; k < o + 16; k++) {
      h += othr[k].toString(16).padStart(2, '0') + ' ';
      a += (othr[k] >= 32 && othr[k] < 127) ? String.fromCharCode(othr[k]) : '.';
    }
    console.log('  ' + o.toString(16).padStart(6) + ': ' + h + ' ' + a);
  }
}
dump(0x10e140, 0x60, 'Der Stack-Kandidat X=0x10000');
dump(0x0, 0x40, 'OTHR+0 (die BackupRAM)');
dump(0x8000, 0x40, 'OTHR+0x8000');
dump(0x10000, 0x40, 'OTHR+0x10000');
dump(0x20000, 0x40, 'OTHR+0x20000');
