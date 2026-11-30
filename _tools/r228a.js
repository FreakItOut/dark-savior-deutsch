// r228a.js — Datei mit Zeigern in den Bereich 0x2FA000..0x2FE000 (Item-Namen)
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

for (const name of files) {
  let d; try { d = F.readFile(name); } catch (e) { continue; }
  const hits = [];
  for (let o = 0; o + 4 <= d.length; o++) {
    const v = d.readUInt32BE(o);
    if (v >= 0x2FA000 && v < 0x2FE000) { hits.push('0x' + o.toString(16) + '->0x' + v.toString(16)); if (hits.length > 6) break; }
  }
  if (hits.length) console.log(name + ' (' + d.length + '): ' + hits.join(' '));
}
