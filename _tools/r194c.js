// r194c.js — Font-Basis finden: an welcher Basis hat Code 0x2D (FR='é') Tinte?
const fs = require('fs');
const { makeFsm } = require('./iso_fs.js');
const EU = makeFsm(fs.readFileSync('Original_CD/Dark Savior (Europe) (Track 1).bin'));
const FR = makeFsm(fs.readFileSync('_work/fr_track1.bin'));
const eu = EU.readFile('0BOOT.BIN');
const fr = FR.readFile('0BOOT.BIN');
function art(buf, off) {
  const rows = [];
  for (let y = 0; y < 8; y++) {
    const v = buf[off + y];
    let s = '';
    for (let x = 7; x >= 0; x--) s += (v >> x) & 1 ? '#' : '.';
    rows.push(s);
  }
  return rows;
}
const ink = rows => rows.join('').split('').filter(c => c === '#').length;
const codes = [0x2d, 0x5b, 0x5f];
console.log('Suche Basis, bei der die FR-Codes 0x2D/0x5B/0x5F Tinte haben und EU anders ist:');
for (let base = 0x2000; base < 0x4000; base += 8) {
  for (const c of codes) {
    const off = base + c * 8;
    if (off + 8 > fr.length) continue;
    const a = art(eu, off), b = art(fr, off);
    const ia = ink(a), ib = ink(b);
    const changed = a.join('') !== b.join('');
    if (changed && ib >= 4 && ib <= 34 && ia >= 0) {
      console.log('');
      console.log('base=0x' + base.toString(16) + '  code=0x' + c.toString(16) + '  off=0x' + off.toString(16) + '  inkEU=' + ia + ' inkFR=' + ib);
      console.log('   EU: ' + a.join('|'));
      console.log('   FR: ' + b.join('|'));
    }
  }
}
