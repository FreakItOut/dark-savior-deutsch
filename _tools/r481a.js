// r481a.js — Alle Dateien: 2 aufeinanderfolgende 2048-B-Sektoren im State?
const fs = require('fs');
const { makeFsm } = require('./iso_fs.js');
const F = makeFsm(fs.readFileSync('Original_CD/Dark Savior (Europe) (Track 1).bin'));
const ss = fs.readFileSync('C:/Users/FreakItOut/AppData/Roaming/YabaSanshiro/MK-81304_007.yss');
const files = [];
(function walk(entries, prefix) {
  for (const e of entries) {
    if (e.dir) { if (e.name !== '.' && e.name !== '..') walk(F.readDir(e.extent), prefix + e.name + '/'); }
    else files.push(prefix + e.name);
  }
})(F.readDir(20), '');
let checked = 0;
const found = [];
for (const name of files) {
  let d;
  try { d = F.readFile(name); } catch (e) { continue; }
  if (d.length < 8192) continue;
  checked++;
  let hit = false;
  for (let o = 0; o + 4096 <= d.length && !hit; o += 4096) {
    const i = ss.indexOf(d.slice(o, o + 2048));
    if (i >= 0) {
      // naechster Sektor muss folgen
      let ok = 0;
      for (let k = 0; k < 2048; k++) if (ss[i + 2048 + k] === d[o + 2048 + k]) ok++;
      if (ok > 1500) { found.push([name, o, i]); hit = true; }
    }
  }
  if (checked % 100 === 0) console.log('geprueft ' + checked + ', Treffer ' + found.length);
}
console.log('\nDateien mit 2 zusammenhaengenden Sektoren im State:');
for (const [n, o, i] of found) console.log('  ' + n + '  Datei 0x' + o.toString(16) + ' -> State 0x' + i.toString(16));
