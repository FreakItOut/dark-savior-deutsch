// r356a.js — welche Programmdateien sind im Fehler-RAM geladen?
const fs = require('fs');
const { makeFsm } = require('./iso_fs.js');
const ram = fs.readFileSync('_work/fehler_ram.bin');
const DE = makeFsm(fs.readFileSync('Deutsch_Patch/Dark Savior (Deutsch) (Track 1).bin'));
const EU = makeFsm(fs.readFileSync('Original_CD/Dark Savior (Europe) (Track 1).bin'));
const files = [];
(function walk(entries, prefix) {
  for (const e of entries) {
    if (e.dir) { if (e.name !== '.' && e.name !== '..') walk(DE.readDir(e.extent), prefix + e.name + '/'); }
    else files.push(prefix + e.name);
  }
})(DE.readDir(20), '');
function loaded(buf, tag) {
  // Proben aus verschiedenen Bereichen
  const probes = [];
  for (const frac of [0.1, 0.25, 0.5, 0.75, 0.9]) {
    const o = Math.floor(buf.length * frac);
    if (o + 32 <= buf.length) probes.push(o);
  }
  let hit = 0, where = -1;
  for (const o of probes) {
    const i = ram.indexOf(buf.slice(o, o + 32));
    if (i >= 0) { hit++; if (where < 0) where = i; }
  }
  if (hit >= 3) console.log(tag + ' geladen: ' + hit + '/' + probes.length + ' Proben, erste bei Datei 0x' + where.toString(16));
}
for (const name of files) {
  if (!/PROGRAM\.\d+$/.test(name)) continue;
  let b;
  try { b = DE.readFile(name); } catch (e) { continue; }
  if (b.length < 2000) continue;
  loaded(b, name);
}
