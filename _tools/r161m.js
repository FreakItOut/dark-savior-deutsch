// r161m.js — Die 18-Byte-Records hinter der Stride-Tabelle (EU vs FR)
const fs = require('fs');
const { makeFsm } = require('./iso_fs.js');
const EU = makeFsm(fs.readFileSync('Original_CD/Dark Savior (Europe) (Track 1).bin'));
const FR = makeFsm(fs.readFileSync('_work/fr_track1.bin'));
function findStride(b, s, e, stride) {
  // laengste Folge von u16 LE, die um 'stride' inkrementiert
  let best = null;
  for (let o = s; o + 2 < e; o++) {
    let n = 1, v = b.readUInt16LE(o);
    while (o + 2 * (n + 1) <= e && b.readUInt16LE(o + 2 * n) === v + stride * n) n++;
    if (!best || n > best.n) best = { o, n, v };
  }
  return best;
}
for (const nm of ['514', '515']) {
  const a = EU.readFile('D_SAVIOR/PROGRAM.' + nm);
  const b = FR.readFile('D_SAVIOR/PROGRAM.' + nm);
  const sa = findStride(a, 0x20, Math.min(0x400, a.length), 0x12);
  const sb = findStride(b, 0x20, Math.min(0x400, b.length), 0x12);
  console.log('=========== PROGRAM.' + nm + ' ===========');
  console.log('  EU Stride-Tabelle @0x' + sa.o.toString(16) + ', ' + sa.n + ' Eintraege, erster Wert 0x' + sa.v.toString(16));
  console.log('  FR Stride-Tabelle @0x' + sb.o.toString(16) + ', ' + sb.n + ' Eintraege, erster Wert 0x' + sb.v.toString(16));
  for (const [tag, buf, t] of [['EU', a, sa], ['FR', b, sb]]) {
    console.log('  --- ' + tag + ': Records ab 0x' + t.v.toString(16) + ' (18 B je Record, ' + t.n + ') ---');
    for (let i = 0; i < t.n; i++) {
      const o = t.v + i * 18;
      if (o + 18 > buf.length) break;
      let h = '', u = '';
      for (let k = 0; k < 18; k++) { h += buf[o + k].toString(16).padStart(2, '0') + ' '; }
      for (let k = 0; k + 1 < 18; k += 2) u += buf.readUInt16BE(o + k).toString(16).padStart(4, '0') + ' ';
      console.log('    [' + i + '] @0x' + o.toString(16) + ': ' + h + ' | u16BE: ' + u);
    }
  }
  console.log('  --- Byte-Diff EU vs FR im Record-Bereich ---');
  const n = Math.min(18 * sa.n, 18 * sb.n, a.length - sa.v, b.length - sb.v);
  let same = 0;
  for (let k = 0; k < n; k++) if (a[sa.v + k] === b[sb.v + k]) same++;
  console.log('    gleich: ' + same + '/' + n + ' (' + (100 * same / n).toFixed(1) + '%)');
}
