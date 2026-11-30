// r479a.js — Gross-/Kleinschreibung ignorierende Textsuche (Item-Beschreibungen)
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
function findCI(d, s) {
  const nd = d.toString('latin1').toLowerCase();
  return nd.indexOf(s.toLowerCase());
}
for (const w of ['bloom', 'blue rose', 'mysterious', 'bracelet', 'warrior']) {
  const hits = [];
  for (const name of files) {
    let d;
    try { d = F.readFile(name); } catch (e) { continue; }
    let i = -1;
    const nd = d.toString('latin1').toLowerCase();
    while ((i = nd.indexOf(w.toLowerCase(), i + 1)) >= 0) { hits.push(name + ' +0x' + i.toString(16)); break; }
    if (hits.length > 8) break;
  }
  console.log('"' + w + '": ' + (hits.join(', ') || '-'));
}
