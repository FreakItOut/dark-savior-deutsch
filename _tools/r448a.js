// r448a.js — Alle Dateien der Disc durchsuchen: welche ist in den Buch-States geladen?
const fs = require('fs');
const { makeFsm } = require('./iso_fs.js');
const F = makeFsm(fs.readFileSync('Original_CD/Dark Savior (Europe) (Track 1).bin'));
const wh = fs.readFileSync('_work/buch2_wramh_sw.bin');
const wl = fs.readFileSync('_work/buch2_wraml_sw.bin');
// Dateiliste
const files = [];
(function walk(entries, prefix) {
  for (const e of entries) {
    if (e.dir) { if (e.name !== '.' && e.name !== '..') walk(F.readDir(e.extent), prefix + e.name + '/'); }
    else files.push(prefix + e.name);
  }
})(F.readDir(20), '');
console.log('Dateien: ' + files.length);
let checked = 0, found = [];
for (const name of files) {
  let d;
  try { d = F.readFile(name); } catch (e) { continue; }
  if (d.length < 4096) continue;
  checked++;
  const hist = new Map();
  const probes = [0.05, 0.2, 0.35, 0.5, 0.65, 0.8].map((f) => Math.floor(d.length * f)).filter((o) => o + 48 <= d.length);
  let any = false;
  for (const o of probes) {
    const pat = d.slice(o, o + 48);
    let i = wh.indexOf(pat);
    if (i >= 0) { const b = i - o; hist.set('H' + b, (hist.get('H' + b) || 0) + 1); any = true; }
    i = wl.indexOf(pat);
    if (i >= 0) { const b = i - o; hist.set('L' + b, (hist.get('L' + b) || 0) + 1); any = true; }
  }
  if (any) {
    const best = [...hist].sort((x, y) => y[1] - x[1])[0];
    if (best[1] >= 3) found.push([name, best[0], best[1], probes.length]);
  }
  if (checked % 50 === 0) console.log('  geprueft: ' + checked + ', Treffer: ' + found.length);
}
console.log('\nTreffer mit >=3 Proben an einer Basis:');
for (const [n, b, c, t] of found.sort((x, y) => y[2] - x[2])) console.log('  ' + n + '  ' + b + '  (' + c + '/' + t + ')');
