// r240a.js — Welche ISO-Dateien sind im Buch-Save-State im RAM geladen?
const fs = require('fs');
const { makeFsm } = require('./iso_fs.js');
const sw = fs.readFileSync('_work/ss5_othr_swapped.bin');
const F = makeFsm(fs.readFileSync('Deutsch_Patch/Dark Savior (Deutsch) (Track 1).bin'));

const files = [];
(function walk(entries, prefix) {
  for (const e of entries) {
    if (e.dir) { if (e.name !== '.' && e.name !== '..') walk(F.readDir(e.extent), prefix + e.name + '/'); }
    else files.push(prefix + e.name);
  }
})(F.readDir(20), '');

const res = [];
for (const name of files) {
  let d; try { d = F.readFile(name); } catch (e) { continue; }
  if (d.length < 64) continue;
  let hits = 0, tries = 0;
  for (let k = 0; k < 8; k++) {
    const o = Math.floor((d.length - 32) * (k + 0.5) / 8);
    const i = sw.indexOf(d.slice(o, o + 32));
    tries++;
    if (i >= 0) { hits++; if (hits === 1) var firstOff = i; }
  }
  if (hits >= 2) res.push({ name, hits, tries, size: d.length, ram: firstOff + 0xF0000 });
}
res.sort((a, b) => b.hits - a.hits || a.size - b.size);
for (const r of res) console.log(r.name.padEnd(26) + ' Treffer ' + r.hits + '/' + r.tries + '  Groesse ' + String(r.size).padStart(8) + '  erste Stelle RAM ca. 0x' + r.ram.toString(16));
