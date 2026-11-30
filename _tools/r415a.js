// r415a.js — echte 16-Bit-Texttabellen (ueberwiegend Buchstaben) in allen Dateien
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
  let d;
  try { d = F.readFile(name); } catch (e) { continue; }
  const hits = [];
  for (let p = 0; p + 24 <= d.length; p += 2) {
    let chars = 0, good = 0;
    for (let k = 0; k < 12; k++) {
      const v = d.readUInt16BE(p + k * 2);
      if (v >= 0x20 && v < 0x7f) { chars++; good++; }
      else if (v === 0x0a || v === 0x0d) good++;
    }
    if (chars >= 10 && good >= 11) hits.push(p);
  }
  if (hits.length) {
    console.log(name + ': ' + hits.length + ' Positionen');
    for (const p of hits.slice(0, 4)) {
      let t = '';
      for (let k = 0; k < 24; k++) { const v = d.readUInt16BE(p + k * 2); t += v >= 32 && v < 127 ? String.fromCharCode(v) : (v === 0 ? '|' : '.'); }
      console.log('   0x' + p.toString(16) + '  "' + t + '"');
    }
  }
}
