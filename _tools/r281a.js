// r281a.js — Caesar- und XOR-invariante Wortsuche ueber alle ISO-Dateien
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

function scan(buf, word) {
  const w = [...word].map(c => c.charCodeAt(0));
  const hits = { add: [], xor: [] };
  for (let i = 0; i + w.length <= buf.length; i++) {
    let okA = true, okX = true;
    for (let k = 1; k < w.length; k++) {
      if (((buf[i + k] - buf[i + k - 1]) & 0xFF) !== ((w[k] - w[k - 1]) & 0xFF)) { okA = false; }
      if ((buf[i + k] ^ buf[i + k - 1]) !== (w[k] ^ w[k - 1])) { okX = false; }
      if (!okA && !okX) break;
    }
    if (okA) hits.add.push(i);
    if (okX) hits.xor.push(i);
  }
  return hits;
}
for (const word of ['Rose', 'flower', 'Lavian', 'Mysterious']) {
  for (const name of files) {
    if (/PROGRAM\.(513|516)$/.test(name)) continue;
    let d; try { d = F.readFile(name); } catch (e) { continue; }
    const h = scan(d, word);
    if (h.add.length || h.xor.length) {
      console.log(word + '  ' + name + '  add=' + h.add.slice(0, 4).map(x => '0x' + x.toString(16)).join(',') + '  xor=' + h.xor.slice(0, 4).map(x => '0x' + x.toString(16)).join(','));
    }
  }
}
console.log('fertig');
