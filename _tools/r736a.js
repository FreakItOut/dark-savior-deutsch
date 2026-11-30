// r736a.js — Kopien der Dialogschriften (echte Startoffsets 0x15774 / 0x15C3A) suchen
const fs = require('fs');
const { makeFsm } = require('./iso_fs.js');
const p4 = fs.readFileSync('_work/PROGRAM004.bin');
const FONTS = [
  ['8x12', 0x15774, 12],
  ['8x15', 0x15c3a, 15],
];
const track = fs.readFileSync('Original_CD/Dark Savior (Europe) (Track 1).bin');
const F = makeFsm(track);
const files = [];
(function walk(lba, prefix) {
  for (const e of F.readDir(lba)) {
    if (e.name === '.' || e.name === '..') continue;
    if (e.dir) walk(e.extent, prefix + e.name + '/');
    else files.push({ path: prefix + e.name, extent: e.extent, size: e.size });
  }
})(20, '');
for (const [tag, base, gh] of FONTS) {
  const s = p4.slice(base + gh * 0x41, base + gh * 0x47); // 'A'..'F'
  console.log(tag + ': ' + s.toString('hex'));
  let p = 0; const hits = [];
  while ((p = track.indexOf(s, p)) >= 0) { hits.push(p); p++; }
  console.log('  roh: ' + hits.map(h => '0x' + h.toString(16)).join(', '));
  for (const f of files) {
    if ((f.extent + Math.ceil(f.size / 2048)) * 2352 > track.length) continue;
    let d; try { d = F.payload(f.extent, Math.max(1, Math.ceil(f.size / 2048))).slice(0, f.size); } catch (e) { continue; }
    let q = 0; const hh = [];
    while ((q = d.indexOf(s, q)) >= 0) { hh.push(q); q++; }
    if (hh.length) console.log('  ' + f.path + ': ' + hh.map(h => '0x' + h.toString(16)).join(', '));
  }
  // auch Teil-Signatur (nur 'A'..'C', 3 Glyphen) fuer verschobene Kopien
  const s3 = p4.slice(base + gh * 0x41, base + gh * 0x44);
  for (const f of files) {
    if ((f.extent + Math.ceil(f.size / 2048)) * 2352 > track.length) continue;
    let d; try { d = F.payload(f.extent, Math.max(1, Math.ceil(f.size / 2048))).slice(0, f.size); } catch (e) { continue; }
    let q = 0; const hh = [];
    while ((q = d.indexOf(s3, q)) >= 0) { hh.push(q); q++; }
    if (hh.length > 1) console.log('  (3er) ' + f.path + ': ' + hh.map(h => '0x' + h.toString(16)).join(', '));
  }
}
