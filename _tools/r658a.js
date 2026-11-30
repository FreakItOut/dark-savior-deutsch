// r658a.js — Weitere Huffman-Baumtabellen (132 u16, steigend) in allen Dateien suchen
const fs = require('fs');
const { makeFsm } = require('./iso_fs.js');
const F = makeFsm(fs.readFileSync('Original_CD/Dark Savior (Europe) (Track 1).bin'));
const files = [];
(function walk(entries, prefix) {
  for (const e of entries) {
    if (e.dir) { if (e.name !== '.' && e.name !== '..') walk(F.readDir(e.extent), prefix + e.name + '/'); }
    else files.push(prefix + e.name);
  }
})(F.readDir(20), '');
for (const name of files) {
  let d;
  try { d = F.readFile(name); } catch (e) { continue; }
  if (d.length < 0x400) continue;
  const hits = [];
  let run = [];
  for (let p = 0; p + 2 <= d.length; p += 2) {
    const v = d.readUInt16BE(p);
    if (v < 0x8000 && (run.length === 0 || v >= run[run.length - 1][1])) run.push([p, v]);
    else { if (run.length >= 100) hits.push([run[0][0], run.length, run[0][1], run[run.length - 1][1]]); run = v < 0x8000 ? [[p, v]] : []; }
  }
  if (run.length >= 100) hits.push([run[0][0], run.length, run[0][1], run[run.length - 1][1]]);
  if (hits.length) {
    console.log(name + ':');
    for (const [s, n, a, b] of hits.slice(0, 5)) console.log('   0x' + s.toString(16) + '  ' + n + ' Werte 0x' + a.toString(16) + '..0x' + b.toString(16));
  }
}
