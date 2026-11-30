// r220c.js — case-insensitive Suche nach Item-/Menue-Strings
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

const needles = ['rose', 'flower', 'lavian', 'mysterious', 'bloom', 'data', 'item', 'equip', 'status', 'point', 'continue', 'new game', 'start'];
for (const f of files) {
  let d; try { d = F.readFile(f); } catch (e) { continue; }
  // in ASCII umwandeln (nur druckbare, Kleinbuchstaben)
  let s = '';
  for (let i = 0; i < d.length; i++) { const b = d[i]; s += (b >= 32 && b < 127) ? String.fromCharCode(b).toLowerCase() : '\n'; }
  const hits = [];
  for (const n of needles) {
    let i = -1;
    while ((i = s.indexOf(n, i + 1)) >= 0) { hits.push(n + '@0x' + i.toString(16)); if (hits.length > 12) break; }
    if (hits.length > 12) break;
  }
  if (hits.length) console.log(f + ' (' + d.length + ' B): ' + hits.slice(0, 12).join(', '));
}
