// r162h.js — Alle +0x12-Tabellen finden und die 18-Byte-Records korrekt lesen
const fs = require('fs');
const { makeFsm } = require('./iso_fs.js');
const EU = makeFsm(fs.readFileSync('Original_CD/Dark Savior (Europe) (Track 1).bin'));
const FR = makeFsm(fs.readFileSync('_work/fr_track1.bin'));

function findTables(b) {
  const tables = [];
  let o = 0;
  while (o + 6 <= b.length) {
    // maximale Folge mit delta 0x12
    let n = 1, v = b.readUInt16LE(o);
    while (o + 2 * (n + 1) <= b.length && b.readUInt16LE(o + 2 * n) === v + 0x12 * n) n++;
    if (n >= 3) {
      tables.push({ at: o, n, first: v, last: v + 0x12 * (n - 1) });
      o += 2 * n;
    } else o += 1;
  }
  return tables;
}
function hex(b, o, n) {
  let s = '';
  for (let k = 0; k < n; k++) s += (o + k < b.length ? b[o + k].toString(16).padStart(2, '0') : '--') + ' ';
  return s;
}
for (const nm of ['514', '515']) {
  const a = EU.readFile('D_SAVIOR/PROGRAM.' + nm);
  const b = FR.readFile('D_SAVIOR/PROGRAM.' + nm);
  for (const [tag, buf] of [['EU', a], ['FR', b]]) {
    const t = findTables(buf);
    console.log('=== PROGRAM.' + nm + ' ' + tag + ': ' + t.length + ' +0x12-Tabellen ===');
    for (const x of t.slice(0, 20)) {
      console.log('  Tabelle @0x' + x.at.toString(16) + ': ' + x.n + ' Zeiger, 0x' + x.first.toString(16) + '..0x' + x.last.toString(16));
      // Records lesen
      if (x.first + 18 <= buf.length) {
        for (let i = 0; i < Math.min(3, x.n); i++) {
          const ro = x.first + i * 18;
          console.log('     Record ' + i + ' @0x' + ro.toString(16) + ': ' + hex(buf, ro, 18));
        }
      }
    }
  }
}
