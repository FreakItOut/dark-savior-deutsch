// r463a.js — ISO-Verzeichnis auflisten (Dateien ausserhalb D_SAVIOR?)
const fs = require('fs');
const { makeFsm } = require('./iso_fs.js');
const F = makeFsm(fs.readFileSync('Original_CD/Dark Savior (Europe) (Track 1).bin'));
function walk(entries, prefix, depth) {
  for (const e of entries) {
    if (e.dir) {
      if (e.name !== '.' && e.name !== '..') {
        if (depth < 2) { console.log(prefix + e.name + '/'); walk(F.readDir(e.extent), prefix + e.name + '/', depth + 1); }
      }
    } else {
      console.log(prefix + e.name + '  (' + e.size + ' B)');
    }
  }
}
walk(F.readDir(20), '', 0);
