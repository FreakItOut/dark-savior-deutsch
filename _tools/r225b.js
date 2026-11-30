// r225b.js — FR-Image nach Item-Texten absuchen (Rose, Bleue, fleur ...)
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
const needles = ['rose', 'bleue', 'bleu', 'fleur', 'mysterieux', 'myst', 'lavian'];
for (const f of files) {
  let d; try { d = FR.readFile(f); } catch (e) { continue; }
  let s = '';
  for (let i = 0; i < d.length; i++) { const b = d[i]; s += (b >= 32 && b < 127) ? String.fromCharCode(b).toLowerCase() : '\n'; }
  const hits = [];
  for (const n of needles) {
    let i = -1;
    while ((i = s.indexOf(n, i + 1)) >= 0) { hits.push(n + '@0x' + i.toString(16)); if (hits.length > 10) break; }
  }
  if (hits.length) console.log(f + ': ' + hits.slice(0, 10).join(', '));
}
