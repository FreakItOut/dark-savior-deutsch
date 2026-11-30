// ssdialog.js — Die Dialog-Datenzone: WRAM-L @0x002AC000+ + die Token-Runs
const fs = require('fs');
const ss = fs.readFileSync('C:/Users/FreakItOut/AppData/Roaming/YabaSanshiro/MK-81304_000.yss');
const OTHR_DATA = 0x248d1a;
const WRAML = OTHR_DATA + 0x110000; // die File-Offset-Basis der WRAM-L
const WRAMH = OTHR_DATA + 0x10000;  // die File-Offset-Basis der WRAM-H

function dump(off, n, label, base) {
  console.log('\n' + label + ' (File-0x' + off.toString(16) + ', ' + base + '+0x' + (off - base).toString(16) + '):');
  for (let o = off; o < off + n; o += 16) {
    let h = '', a = '';
    for (let k = o; k < o + 16; k++) {
      h += ss[k].toString(16).padStart(2, '0') + ' ';
      a += (ss[k] >= 32 && ss[k] < 127) ? String.fromCharCode(ss[k]) : '.';
    }
    console.log('  ' + (o - base).toString(16).padStart(6) + ': ' + h + ' ' + a);
  }
}

// 1) Die R-Pointer-Zone: WRAM-L 0x002b8d90 = File 0x248d1a+0x110000+0xB8D90
dump(WRAML + 0xB8D80, 0x80, 'Der R-Pointer 0x002b8d90 ±0x40', WRAML);

// 2) Die 0FONT-Directory-Zone: WRAM-L 0x002ACEC8
dump(WRAML + 0xACEC0, 0x100, 'Die 0FONT-Directory-Zone 0x002ACEC8', WRAML);

// 3) Die Token-Runs: die [7f][XX]-Paare (Stride 2) in WRAM-L + WRAM-H
function tokenRuns(buf, base, label) {
  console.log('\n=== Die 7f-Token-Runs in ' + label + ' (>= 8 Paare): ===');
  let count = 0;
  for (let i = 0; i + 16 <= buf.length; i += 1) {
    if (buf[i] !== 0x7f) continue;
    let n = 0;
    while (i + (n + 1) * 2 <= buf.length && buf[i + (n + 1) * 2] === 0x7f) n++;
    if (n >= 8) {
      const los = [];
      for (let k = 0; k <= n; k++) los.push(buf[i + k * 2 + 1]);
      console.log('  ' + base + '+0x' + i.toString(16) + ' (' + (n + 1) + ' Paare): los=' + los.map(v => v.toString(16).padStart(2, '0')).join(' '));
      count++;
      if (count >= 25) { console.log('  ...'); break; }
    }
  }
  if (!count) console.log('  0 Runs');
}
tokenRuns(ss.slice(WRAML, WRAML + 0x100000), 'WRAM-L', 'WRAM-L');
tokenRuns(ss.slice(WRAMH, WRAMH + 0x100000), 'WRAM-H', 'WRAM-H');
