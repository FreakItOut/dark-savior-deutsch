// r476a.js — Item-Texte in 16-Bit-Form suchen (BE/LE) in allen Dateien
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
function pat16(s, le) {
  const b = [];
  for (const ch of s) {
    const c = ch.charCodeAt(0);
    if (le) b.push(c & 0xff, c >> 8); else b.push(c >> 8, c & 0xff);
  }
  return Buffer.from(b);
}
const words = ['Blue Rose', 'Mysterious', 'Lavian', 'Garian', 'Warrior'];
for (const w of words) {
  for (const le of [false, true]) {
    const n = pat16(w, le);
    const hits = [];
    for (const name of files) {
      let d;
      try { d = F.readFile(name); } catch (e) { continue; }
      const i = d.indexOf(n);
      if (i >= 0) hits.push(name + ' +0x' + i.toString(16));
      if (hits.length > 6) break;
    }
    if (hits.length) console.log('"' + w + '" ' + (le ? 'LE' : 'BE') + ': ' + hits.join(', '));
  }
}
console.log('fertig');
