// r311a.js — Font-Deskriptor suchen: (width,height,bpp,firstChar) = (8,16,1,0x20)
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

function scan(d) {
  const hits = [];
  for (let p = 0; p + 16 <= d.length; p += 2) {
    const w = d.readUInt16BE(p), h = d.readUInt16BE(p + 2), bpp = d.readUInt16BE(p + 4), fc = d.readUInt16BE(p + 6);
    if (w >= 4 && w <= 32 && h >= 4 && h <= 32 && bpp >= 1 && bpp <= 8 && fc >= 0 && fc <= 0x80) {
      // Datenzeiger dahinter?
      const ptr = d.readUInt32BE(p + 8);
      if (ptr >= 0x2B0000 && ptr < 0x2D0000) hits.push({ p, w, h, bpp, fc, ptr });
    }
  }
  return hits;
}
for (const name of files) {
  let d; try { d = F.readFile(name); } catch (e) { continue; }
  const hits = scan(d);
  if (hits.length) {
    console.log(name + ':');
    for (const h of hits.slice(0, 6)) console.log('  @0x' + h.p.toString(16) + '  w=' + h.w + ' h=' + h.h + ' bpp=' + h.bpp + ' first=0x' + h.fc.toString(16) + ' ptr=0x' + h.ptr.toString(16));
  }
}
