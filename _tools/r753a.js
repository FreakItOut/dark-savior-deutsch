// r753a.js — FR-Programm.506: alle Diff-Bereiche (Run-Laengen) mit Umgebung
const fs = require('fs');
const { makeFsm } = require('./iso_fs.js');
const F = makeFsm(fs.readFileSync('_work/fr_track1.bin'));
const a = fs.readFileSync('_work/PROGRAM506.bin');
const b = F.readFile('D_SAVIOR/PROGRAM.506');
let i = 0;
const runs = [];
while (i < a.length) {
  if (a[i] !== b[i]) {
    let j = i; while (j < a.length && a[j] !== b[j]) j++;
    runs.push([i, j - i]);
    i = j;
  } else i++;
}
console.log('Diff-Runs:', runs.length, ' Bytes:', runs.reduce((s, r) => s + r[1], 0));
for (const [o, n] of runs) {
  console.log('0x' + o.toString(16) + ' len=' + n + '  EU=' + a.slice(Math.max(0, o - 8), o + n + 4).toString('hex').slice(0, 120) + '  FR=' + b.slice(Math.max(0, o - 8), o + n + 4).toString('hex').slice(0, 120));
}
