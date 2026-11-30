// r472a.js — Wo steht "Lavian"/"Rose" als ASCII in der EU-Disc? (Item-Datenbank finden)
const fs = require('fs');
const { makeFsm } = require('./iso_fs.js');
const EU = makeFsm(fs.readFileSync('Original_CD/Dark Savior (Europe) (Track 1).bin'));
const files = [];
(function walk(entries, prefix) {
  for (const e of entries) {
    if (e.dir) { if (e.name !== '.' && e.name !== '..') walk(EU.readDir(e.extent), prefix + e.name + '/'); }
    else files.push({ name: prefix + e.name, extent: e.extent, size: e.size });
  }
})(EU.readDir(20), '');
// Datei zu LBA zuordnen
function fileAtLba(lba) {
  for (const f of files) {
    const n = Math.ceil(f.size / 2048);
    if (lba >= f.extent && lba < f.extent + n) return f.name + ' +0x' + ((lba - f.extent) * 2048).toString(16);
  }
  return '?';
}
const raw = fs.readFileSync('Original_CD/Dark Savior (Europe) (Track 1).bin');
for (const word of ['Lavian', 'Rose', 'Bracelet', 'Mysterious']) {
  const needle = Buffer.from(word, 'latin1');
  const hits = [];
  let i = -1;
  while ((i = raw.indexOf(needle, i + 1)) >= 0) {
    const lba = Math.floor(i / 2352);
    hits.push([i, fileAtLba(lba)]);
    if (hits.length > 20) break;
  }
  console.log('\n"' + word + '": ' + hits.length + ' Treffer');
  for (const [i, f] of hits.slice(0, 10)) console.log('   Track-Offset 0x' + i.toString(16) + '  -> ' + f);
}
