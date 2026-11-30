// r418a.js — Zeiger auf den Modulkopf (0x06000000..0x06001000) in PROGRAM.496 finden
const fs = require('fs');
const { makeFsm } = require('./iso_fs.js');
const F = makeFsm(fs.readFileSync('Original_CD/Dark Savior (Europe) (Track 1).bin'));
const d = F.readFile('D_SAVIOR/PROGRAM.496');
const hits = [];
for (let p = 0; p + 4 <= d.length; p += 2) {
  const v = d.readUInt32BE(p);
  if (v >= 0x06000000 && v < 0x06001000) hits.push([p, v]);
}
console.log('Zeiger in den Modulkopf: ' + hits.length);
for (const [p, v] of hits.slice(0, 30)) {
  console.log('  0x' + p.toString(16) + ' -> 0x' + v.toString(16));
}
// Welche Stellen zeigen auf 0x06000040/0x44?
for (const target of [0x06000000, 0x06000040, 0x06000044, 0x06000050, 0x060001b0]) {
  const idx = hits.filter(([, v]) => v === target).map(([p]) => '0x' + p.toString(16));
  console.log('  -> 0x' + target.toString(16) + ': ' + (idx.join(', ') || '-'));
}
