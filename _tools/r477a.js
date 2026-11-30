// r477a.js — FR-Image: franzoesische Item-Woerter suchen
const fs = require('fs');
const { makeFsm } = require('./iso_fs.js');
const FR = makeFsm(fs.readFileSync('_work/fr_track1.bin'));
const files = [];
(function walk(entries, prefix) {
  for (const e of entries) {
    if (e.dir) { if (e.name !== '.' && e.name !== '..') walk(FR.readDir(e.extent), prefix + e.name + '/'); }
    else files.push(prefix + e.name);
  }
})(FR.readDir(20), '');
const words = ['fleur', 'Fleur', 'myst', 'Lavian', 'Rose', 'Bracelet', 'Garian'];
for (const w of words) {
  const n = Buffer.from(w, 'latin1');
  const hits = [];
  for (const name of files) {
    let d;
    try { d = FR.readFile(name); } catch (e) { continue; }
    let i = -1;
    while ((i = d.indexOf(n, i + 1)) >= 0) { hits.push(name + ' +0x' + i.toString(16)); break; }
    if (hits.length > 8) break;
  }
  console.log('"' + w + '": ' + (hits.join(', ') || '-'));
}
