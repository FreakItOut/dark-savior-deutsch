// r474a.js — ASCII-Text in einzelnen Dateien suchen (Lavian, Rose)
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
for (const word of ['Lavian', 'Rose', 'Bracelet', 'blooms', 'Mysterious']) {
  const n = Buffer.from(word, 'latin1');
  const hits = [];
  for (const name of files) {
    let d;
    try { d = F.readFile(name); } catch (e) { continue; }
    let i = -1;
    while ((i = d.indexOf(n, i + 1)) >= 0) { hits.push(name + ' +0x' + i.toString(16)); if (hits.length > 12) break; }
    if (hits.length > 12) break;
  }
  console.log('\n"' + word + '": ' + hits.length);
  for (const h of hits.slice(0, 8)) console.log('   ' + h);
}
