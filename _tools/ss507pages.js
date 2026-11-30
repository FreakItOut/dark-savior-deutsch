// ss507pages.js — Die Dialogseiten: die Pointer-Tabelle @0xDF98 + die Seiten-Dumps
const fs = require('fs');
const path = require('path');
const { makeFsm } = require('./iso_fs');
const ROOT = path.resolve(__dirname, '..');
const eu = makeFsm(fs.readFileSync(path.join(ROOT, 'Original_CD', 'Dark Savior (Europe) (Track 1).bin')));
const E = eu.readFile('D_SAVIOR/PROGRAM.507');
const BASE = 0x2B9000;

// Die Pointer ab 0xDF98 sammeln (u32 BE, die plausiblen)
console.log('=== Die Seiten-Pointer @0xDF98+ ===');
const pages = [];
for (let o = 0xDF98; o < 0xDF98 + 0x400; o += 4) {
  const v = E.readUInt32BE(o);
  const off = v - BASE;
  if (off > 0 && off < E.length) pages.push({ o, v, off });
}
console.log('Die Pointer: ' + pages.length);
console.log(pages.slice(0, 40).map(p => '0x' + p.off.toString(16)).join(' '));

// Die ersten 4 Seiten: 96 B hex + die Histogramme
for (const p of pages.slice(0, 4)) {
  const off = p.off;
  let hx = '';
  for (let k = off; k < Math.min(off + 96, E.length); k++) hx += E[k].toString(16).padStart(2, '0') + ' ';
  const h = {};
  for (let k = off; k < Math.min(off + 512, E.length); k++) h[h[E[k]] = 1, E[k]] = (h[E[k]] || 0) + 1;
  const h2 = {};
  for (let k = off; k < Math.min(off + 512, E.length); k++) h2[E[k]] = (h2[E[k]] || 0) + 1;
  console.log('\n=== Die Seite @0x' + off.toString(16) + ' ===');
  console.log(hx);
  console.log('Histogramm: ' + Object.entries(h2).sort((a, b) => b[1] - a[1]).slice(0, 10).map(([k, n]) => k.toString(16) + ':' + n).join(' '));
}
