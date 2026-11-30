// r162i.js — Nulltest: sind die +0x12-Folgen echt oder Messartefakt?
const fs = require('fs');
const { makeFsm } = require('./iso_fs.js');
const EU = makeFsm(fs.readFileSync('Original_CD/Dark Savior (Europe) (Track 1).bin'));
const b = EU.readFile('D_SAVIOR/PROGRAM.514');

function countRuns(buf, stride, minN) {
  let cnt = 0, entries = 0;
  let o = 0;
  while (o + 2 * minN <= buf.length) {
    let n = 1, v = buf.readUInt16LE(o);
    while (o + 2 * (n + 1) <= buf.length && buf.readUInt16LE(o + 2 * n) === v + stride * n) n++;
    if (n >= minN) { cnt++; entries += n; o += 2 * n; }
    else o += 1;
  }
  return { cnt, entries };
}
console.log('=== Original 514 ===');
for (const st of [0x12, 0x10, 0x11, 0x13, 0x14, 0x18]) {
  const r = countRuns(b, st, 3);
  console.log('  stride 0x' + st.toString(16) + ': ' + r.cnt + ' Folgen, ' + r.entries + ' Eintraege');
}
// Shuffle: gleiche Byteverteilung, zufaellige Reihenfolge
const arr = Uint8Array.from(b);
let seed = 12345;
function rnd() { seed = (seed * 1103515245 + 12345) & 0x7fffffff; return seed / 0x7fffffff; }
for (let i = arr.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); const t = arr[i]; arr[i] = arr[j]; arr[j] = t; }
const sh = Buffer.from(arr);
console.log('=== Gemischt (gleiche Verteilung) ===');
for (const st of [0x12, 0x10, 0x11, 0x13, 0x14, 0x18]) {
  const r = countRuns(sh, st, 3);
  console.log('  stride 0x' + st.toString(16) + ': ' + r.cnt + ' Folgen, ' + r.entries + ' Eintraege');
}
// Detail: alle Folgen mit >=4 Eintraegen im Original
console.log('=== Original: Folgen mit >=4 Eintraegen ===');
let o = 0, shown = 0;
while (o + 8 <= b.length && shown < 25) {
  let n = 1, v = b.readUInt16LE(o);
  while (o + 2 * (n + 1) <= b.length && b.readUInt16LE(o + 2 * n) === v + 0x12 * n) n++;
  if (n >= 4) { console.log('  @0x' + o.toString(16) + ': ' + n + 'x ab 0x' + v.toString(16) + '  Bytes: ' + b.slice(o, o + Math.min(2 * n, 24)).toString('hex')); shown++; o += 2 * n; }
  else o += 1;
}
