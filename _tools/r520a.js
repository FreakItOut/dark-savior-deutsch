// r520a.js — Font-Deskriptoren in allen Dateien suchen (breite Kriterien)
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
let hits = 0;
for (const name of files) {
  let d;
  try { d = F.readFile(name); } catch (e) { continue; }
  for (let p = 0; p + 16 <= d.length; p += 2) {
    const w = d.readUInt16BE(p), h = d.readUInt16BE(p + 2), bpp = d.readUInt16BE(p + 4), first = d.readUInt16BE(p + 6);
    if (w < 4 || w > 32 || h < 4 || h > 32 || bpp < 1 || bpp > 8 || first < 0x20 || first > 0x60) continue;
    const data = d.readUInt32BE(p + 8), end = d.readUInt32BE(p + 12);
    const ok = (v) => (v >= 0x00200000 && v < 0x00300000) || (v >= 0x06000000 && v < 0x06100000);
    if (ok(data) && ok(end) && end > data && end - data < 0x4000) {
      console.log(name + ' @0x' + p.toString(16) + '  w=' + w + ' h=' + h + ' bpp=' + bpp + ' first=0x' + first.toString(16) + ' data=0x' + data.toString(16) + ' end=0x' + end.toString(16));
      if (++hits > 25) process.exit(0);
    }
  }
}
console.log('Treffer: ' + hits);
