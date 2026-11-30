// r160b.js — Das Text-Segment: Kopf, Groesse, EU/JP/FR-Vergleich
const fs = require('fs');
const { makeFsm } = require('./iso_fs.js');
function read507(t) { return makeFsm(fs.readFileSync(t)).readFile('D_SAVIOR/PROGRAM.507'); }
const EU = read507('Original_CD/Dark Savior (Europe) (Track 1).bin');
const JP = read507('Original_CD_JP/Dark Savior (Japan) (Track 1).bin');
const FR = read507('_work/fr_track1.bin');

function dump(nm, b, s, n) {
  console.log('=== ' + nm + ' 0x' + s.toString(16) + ' (+0x' + n.toString(16) + ') ===');
  for (let o = s; o < s + n; o += 16) {
    let h = '', a = '';
    for (let k = o; k < Math.min(o + 16, s + n); k++) {
      h += b[k].toString(16).padStart(2, '0') + ' ';
      const c = b[k]; a += (c >= 32 && c < 127) ? String.fromCharCode(c) : '.';
    }
    console.log('0x' + o.toString(16).padStart(5, '0') + ': ' + h.padEnd(48) + ' ' + a);
  }
}
dump('EU', EU, 0x1FC4, 0xC0);
dump('FR', FR, 0x1FC4, 0xC0);
dump('JP', JP, 0x1F7C, 0xC0);

// Ende des Segments: Text-Segment EU 0x1FC4 .. ? -> FR-Diff endet wo?
function lastDiff(a, b) {
  let n = Math.min(a.length, b.length), last = -1, first = -1;
  for (let i = 0; i < n; i++) if (a[i] !== b[i]) { if (first < 0) first = i; last = i; }
  return { first, last };
}
const d = lastDiff(EU, FR);
console.log('EU/FR erster Diff 0x' + d.first.toString(16) + ', letzter Diff 0x' + d.last.toString(16) + ' (EU len 0x' + EU.length.toString(16) + ')');
// EU/JP: wo endet Gemeinsamkeit vor 0x1F7C?
const d2 = lastDiff(EU, JP);
console.log('EU/JP letzter Diff 0x' + d2.last.toString(16));
// Ab wo unterscheiden sich EU/JP durchgehend?
for (let o = 0x1E80; o < 0x2040; o += 0x10) {
  let c = 0; for (let i = 0; i < 0x10; i++) if (EU[o + i] === JP[o + i]) c++;
  console.log('EU==JP @0x' + o.toString(16) + ': ' + c + '/16');
}
// Wort-Statistik im Segment-Kopf (u16 BE): sind das Groessen/Offsets?
console.log('--- EU 0x1FC4 als u16 BE ---');
let s = '';
for (let o = 0x1FC4; o < 0x1FC4 + 0x80; o += 2) s += EU.readUInt16BE(o).toString(16) + ' ';
console.log(s);
console.log('--- FR 0x1FC4 als u16 BE ---');
s = ''; for (let o = 0x1FC4; o < 0x1FC4 + 0x80; o += 2) s += FR.readUInt16BE(o).toString(16) + ' ';
console.log(s);
