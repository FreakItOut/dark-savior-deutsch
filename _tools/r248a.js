// r248a.js — Menue-Strings suchen (Begin/Erase/NEW DATA/Sega Saturn/file)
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
const needles = ['Begin', 'Erase', 'NEW DATA', 'Sega Saturn', 'new file', 'will be created', 'DATA', 'Erase'];
for (const name of files) {
  let d; try { d = F.readFile(name); } catch (e) { continue; }
  const found = [];
  for (const n of needles) { const i = d.indexOf(Buffer.from(n, 'latin1')); if (i >= 0) found.push(n + '@0x' + i.toString(16)); }
  // auch in 2-Byte-Varianten (ASCII + 0x00)
  for (const n of needles) {
    const p = Buffer.alloc(n.length * 2);
    for (let i = 0; i < n.length; i++) p[i * 2] = n.charCodeAt(i);
    const i = d.indexOf(p);
    if (i >= 0) found.push(n + '(16bit)@0x' + i.toString(16));
  }
  if (found.length) console.log(name + ': ' + found.join(', '));
}
