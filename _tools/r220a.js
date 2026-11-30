// r220a.js — ASCII-Strings in allen ISO-Dateien suchen
const fs = require('fs');
const { makeFsm } = require('./iso_fs.js');

const F = makeFsm(fs.readFileSync('Original_CD/Dark Savior (Europe) (Track 1).bin'));
const root = F.readDir(20);
function walk(entries, prefix, out) {
  for (const e of entries) {
    if (e.dir) { if (e.name !== '.' && e.name !== '..') walk(F.readDir(e.extent), prefix + e.name + '/', out); }
    else out.push({ path: prefix + e.name, extent: e.extent, size: e.size });
  }
}
const files = [];
walk(root, '', files);
console.log('Dateien im ISO: ' + files.length);
for (const f of files) if (/D_SAVIOR/i.test(f.path)) console.log('  ' + f.path + '  ' + f.size + ' B');

const needles = ['Blue Rose', 'Mysterious', 'only blooms', 'NEW GAME', 'CONTINUE', 'OPTIONS', 'OPTION', 'Blue', 'Rose'];
for (const f of files) {
  let data;
  try { data = F.readFile(f.path); } catch (e) { continue; }
  const found = [];
  for (const n of needles) {
    const pat = Buffer.from(n, 'latin1');
    const i = data.indexOf(pat);
    if (i >= 0) found.push(n + '@0x' + i.toString(16));
  }
  if (found.length) console.log('TREFFER ' + f.path + ' (' + f.size + ' B): ' + found.join(', '));
}
