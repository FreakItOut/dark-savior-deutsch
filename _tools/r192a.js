// r192a.js — Alle Dateien EU vs FR vergleichen (Patch-Footprint des FR-Projekts)
const fs = require('fs');
const crypto = require('crypto');
const { makeFsm } = require('./iso_fs.js');
const EU = makeFsm(fs.readFileSync('Original_CD/Dark Savior (Europe) (Track 1).bin'));
const FR = makeFsm(fs.readFileSync('_work/fr_track1.bin'));
const sha = b => crypto.createHash('sha1').update(b).digest('hex');
const FS_EU_LEN = fs.statSync('Original_CD/Dark Savior (Europe) (Track 1).bin').size;
const FS_FR_LEN = fs.statSync('_work/fr_track1.bin').size;

function walk(fsm, lba, prefix) {
  const out = [];
  for (const e of fsm.readDir(lba)) {
    if (e.name === '' || e.name === '.' || e.name === '..') continue;
    if (e.name.charCodeAt(0) === 0) continue;
    if (e.dir) out.push(...walk(fsm, e.extent, prefix + e.name + '/'));
    else out.push({ path: prefix + e.name, lba: e.extent, size: e.size });
  }
  return out;
}
const euList = walk(EU, 20, '');
const frList = walk(FR, 20, '');
console.log('EU Dateien: ' + euList.length + '   FR Dateien: ' + frList.length);
let changed = 0, same = 0, sizeDiff = [];
for (const fe of frList) {
  const ee = euList.find(x => x.path.toUpperCase() === fe.path.toUpperCase());
  if (!ee) { console.log('Nur in FR: ' + fe.path); continue; }
  if (ee.size !== fe.size) { sizeDiff.push(fe.path + ' EU=' + ee.size + ' FR=' + fe.size); continue; }
  const eMax = (EU.lookup(fe.path).extent + Math.ceil(fe.size / 2048)) * 2352 + 16;
  const fMax = (FR.lookup(fe.path).extent + Math.ceil(fe.size / 2048)) * 2352 + 16;
  if (fMax > FS_FR_LEN || eMax > FS_EU_LEN) { console.log('AUSSERHALB ' + fe.path + ' (EU ' + eMax + ' / FR ' + fMax + ')'); continue; }
  const a = EU.readFile(fe.path), b = FR.readFile(fe.path);
  if (sha(a) !== sha(b)) { changed++; console.log('GEAENDERT  ' + fe.path + '  (' + fe.size + ' B)'); }
  else same++;
}
console.log('');
console.log('identisch: ' + same + '  geaendert: ' + changed + '  Groessenunterschiede: ' + sizeDiff.length);
for (const s of sizeDiff) console.log('  ' + s);
