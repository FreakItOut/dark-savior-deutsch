// r223b.js — FR-Patch: welche Dateien unterscheiden sich von der EU-Version?
const fs = require('fs');
const { makeFsm } = require('./iso_fs.js');
const EU = makeFsm(fs.readFileSync('Original_CD/Dark Savior (Europe) (Track 1).bin'));
const FR = makeFsm(fs.readFileSync('_work/fr_track1.bin'));

function list(F) {
  const out = [];
  (function walk(entries, prefix) {
    for (const e of entries) {
      if (e.dir) { if (e.name !== '.' && e.name !== '..') walk(F.readDir(e.extent), prefix + e.name + '/'); }
      else out.push(prefix + e.name);
    }
  })(F.readDir(20), '');
  return out;
}
const files = list(EU);
const frFiles = new Set(list(FR));
for (const name of files) {
  if (!frFiles.has(name)) { console.log('NUR EU: ' + name); continue; }
  let a, b;
  try { a = EU.readFile(name); b = FR.readFile(name); } catch (e) { continue; }
  if (a.length !== b.length) { console.log('LAENGE ' + name + ' ' + a.length + ' -> ' + b.length); continue; }
  let diff = 0, first = -1, last = -1;
  for (let i = 0; i < a.length; i++) if (a[i] !== b[i]) { diff++; if (first < 0) first = i; last = i; }
  if (diff) console.log(name.padEnd(28) + ' diff=' + String(diff).padStart(7) + '  0x' + first.toString(16) + '..0x' + last.toString(16));
}
