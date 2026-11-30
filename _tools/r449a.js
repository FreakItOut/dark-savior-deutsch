// r449a.js — Belastbarer Ladetest: 8-KB-Block muss am Stueck im RAM liegen
const fs = require('fs');
const { makeFsm } = require('./iso_fs.js');
const F = makeFsm(fs.readFileSync('Original_CD/Dark Savior (Europe) (Track 1).bin'));
const wh = fs.readFileSync('_work/buch2_wramh_sw.bin');
const wl = fs.readFileSync('_work/buch2_wraml_sw.bin');
const files = [];
(function walk(entries, prefix) {
  for (const e of entries) {
    if (e.dir) { if (e.name !== '.' && e.name !== '..') walk(F.readDir(e.extent), prefix + e.name + '/'); }
    else files.push(prefix + e.name);
  }
})(F.readDir(20), '');
const W = 8192;
let checked = 0, found = [];
for (const name of files) {
  let d;
  try { d = F.readFile(name); } catch (e) { continue; }
  if (d.length < W * 2) continue;
  checked++;
  for (const frac of [0.3, 0.6]) {
    const o = Math.floor(d.length * frac) & ~1;
    const pat = d.slice(o, o + W);
    for (const [tag, w, base] of [['H', wh, 0x06000000], ['L', wl, 0x00200000]]) {
      const i = w.indexOf(pat);
      if (i >= 0) {
        // Laengenpruefung: 32 KB vergleichen
        let same = 0;
        for (let k = 0; k < 32768 && o + k < d.length && i + k < w.length; k++) if (d[o + k] === w[i + k]) same++;
        if (same >= 16384) found.push([name, tag, base + (i - o), same]);
      }
    }
  }
  if (checked % 40 === 0) console.log('  geprueft ' + checked + ', Treffer ' + found.length);
}
console.log('\nEchte Ladetreffer:');
for (const [n, t, a, s] of found.sort((x, y) => y[3] - x[3])) console.log('  ' + n + '  WRAM-' + t + ' Basis 0x' + a.toString(16) + '  (' + s + ' B gleich)');
