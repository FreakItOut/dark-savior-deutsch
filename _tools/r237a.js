// r237a.js — dichte Zeigertabellen (>=20 aufeinanderfolgende 4-Byte-Werte im RAM-Bereich)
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
  let run = 0, best = 0, bestOff = -1, cur = -1;
  for (let o = 0; o + 4 <= d.length; o += 4) {
    const v = d.readUInt32BE(o);
    const ok = v >= 0x2B0000 && v < 0x300000;
    if (ok) { if (run === 0) cur = o; run++; if (run > best) { best = run; bestOff = cur; } }
    else run = 0;
  }
  if (best >= 20) console.log(name + ': ' + best + ' Zeiger am Stueck @0x' + bestOff.toString(16));
}
