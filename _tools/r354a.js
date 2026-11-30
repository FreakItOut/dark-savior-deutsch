// r354a.js — Welche Dateien hat der FR-Patch geaendert? (Hinweis auf weitere Textdateien)
const fs = require('fs');
const { makeFsm } = require('./iso_fs.js');
const EU = makeFsm(fs.readFileSync('Original_CD/Dark Savior (Europe) (Track 1).bin'));
const FR = makeFsm(fs.readFileSync('_work/fr_track1.bin'));
const files = [];
(function walk(entries, prefix) {
  for (const e of entries) {
    if (e.dir) { if (e.name !== '.' && e.name !== '..') walk(EU.readDir(e.extent), prefix + e.name + '/'); }
    else files.push(prefix + e.name);
  }
})(EU.readDir(20), '');
for (const name of files) {
  let a, b;
  try { a = EU.readFile(name); b = FR.readFile(name); } catch (e) { continue; }
  if (a.length !== b.length) { console.log(name + ': Groesse ' + a.length + ' -> ' + b.length); continue; }
  let n = 0, first = -1, last = -1;
  for (let i = 0; i < a.length; i++) if (a[i] !== b[i]) { n++; if (first < 0) first = i; last = i; }
  if (n) console.log(name + ': ' + n + ' Bytes geaendert  (0x' + first.toString(16) + '..0x' + last.toString(16) + ')');
}
