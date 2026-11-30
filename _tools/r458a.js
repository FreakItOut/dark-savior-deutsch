// r458a.js — Font-Atlas aus dem RAM in den Disc-Dateien wiederfinden
const fs = require('fs');
const { makeFsm } = require('./iso_fs.js');
const F = makeFsm(fs.readFileSync('Original_CD/Dark Savior (Europe) (Track 1).bin'));
const wl = fs.readFileSync('_work/buch2_wraml.bin');
const files = [];
(function walk(entries, prefix) {
  for (const e of entries) {
    if (e.dir) { if (e.name !== '.' && e.name !== '..') walk(F.readDir(e.extent), prefix + e.name + '/'); }
    else files.push(prefix + e.name);
  }
})(F.readDir(20), '');
const ramOff = 0x2d0000 - 0x200000;
const pats = [];
for (const delta of [0x0, 0x400, 0x1000, 0x2000]) {
  pats.push([delta, wl.slice(ramOff + delta, ramOff + delta + 128)]);
}
let checked = 0, found = 0;
for (const name of files) {
  let d;
  try { d = F.readFile(name); } catch (e) { continue; }
  checked++;
  for (const [delta, pat] of pats) {
    const i = d.indexOf(pat);
    if (i >= 0) { console.log(name + '  RAM+0x' + delta.toString(16) + ' -> Datei 0x' + i.toString(16)); found++; }
  }
}
console.log('geprueft ' + checked + ', Treffer ' + found);
