// r727a.js — Kopien der Dialog-Schriften (8x12 / 8x15) auf der EU-Disc suchen
const fs = require('fs');
const { makeFsm } = require('./iso_fs.js');
const p4 = fs.readFileSync('_work/PROGRAM004.bin');
const F8x15 = 0x16207, F8x12 = 0x15BDC;
function sig(base, gh) { return p4.slice(base + gh * 0x41, base + gh * 0x47); }
const track = fs.readFileSync('Original_CD/Dark Savior (Europe) (Track 1).bin');
const F = makeFsm(track);
const files = [];
(function walk(lba, prefix) {
  for (const e of F.readDir(lba)) {
    if (e.name === '.' || e.name === '..') continue;
    if (e.dir) { files.push({ path: prefix + e.name + '/', dir: true }); walk(e.extent, prefix + e.name + '/'); }
    else files.push({ path: prefix + e.name, dir: false, extent: e.extent, size: e.size });
  }
})(20, '');
console.log('Dateien:', files.filter(f => !f.dir).length);
const targets = [['8x15', sig(F8x15, 15)], ['8x12', sig(F8x12, 12)]];
for (const [tag, s] of targets) console.log(tag + '-Signatur: ' + s.toString('hex'));
for (const [tag, s] of targets) {
  let p = 0; const hits = [];
  while ((p = track.indexOf(s, p)) >= 0) { hits.push(p); p++; }
  console.log('roh ' + tag + ': ' + hits.map(h => '0x' + h.toString(16)).join(', '));
}
for (const f of files) {
  if (f.dir) continue;
  let d;
  try { d = F.payload(f.extent, Math.max(1, Math.ceil(f.size / 2048))).slice(0, f.size); } catch (e) { continue; }
  for (const [tag, s] of targets) {
    let p = 0; const hits = [];
    while ((p = d.indexOf(s, p)) >= 0) { hits.push(p); p++; }
    if (hits.length) console.log(tag + ' in ' + f.path + ': ' + hits.map(h => '0x' + h.toString(16)).join(', '));
  }
}
