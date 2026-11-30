// r756a.js — FR-0BOOT: Diff-Cluster (Glyph-Edits?) finden
const fs = require('fs');
const { makeFsm } = require('./iso_fs.js');
const F = makeFsm(fs.readFileSync('_work/fr_track1.bin'));
const a = F.readFile('0BOOT.BIN');
const b = fs.readFileSync('_work/0BOOT_eu.bin');
console.log('Groessen', a.length, b.length);
let i = 0; const runs = [];
while (i < Math.min(a.length, b.length)) {
  if (a[i] !== b[i]) { let j = i; while (j < a.length && a[j] !== b[j]) j++; runs.push([i, j - i]); i = j; } else i++;
}
console.log('Runs:', runs.length);
// Cluster: Abstaende < 0x40 zusammenfassen
const cl = [];
for (const [o, n] of runs) {
  const last = cl[cl.length - 1];
  if (last && o - (last.end) < 0x40) { last.end = o + n; last.bytes += n; last.runs++; }
  else cl.push({ start: o, end: o + n, bytes: n, runs: 1 });
}
console.log('Cluster:', cl.length);
for (const c of cl) console.log('0x' + c.start.toString(16) + '..0x' + (c.end - 1).toString(16) + '  runs=' + c.runs + ' bytes=' + c.bytes + ' span=' + (c.end - c.start).toString(16));
