// r314a.js — Glyph 'A' aus dem RAM-Font im ISO suchen (Quelldatei finden)
const fs = require('fs');
const R = require('./ram_ss5.js');
const { makeFsm } = require('./iso_fs.js');
const EU = makeFsm(fs.readFileSync('Original_CD/Dark Savior (Europe) (Track 1).bin'));

function glyph(data, first, w, h, code) {
  const gb = Math.ceil((w * h) / 8);
  const off = data + (code - first) * gb;
  const out = [];
  for (let i = 0; i < gb; i++) out.push(R.ram8(off + i));
  return Buffer.from(out);
}
const fonts = [
  { name: '8x12', data: 0x2a7774, w: 8, h: 12, first: 0x21 },
  { name: '8x15', data: 0x2a7c3a, w: 8, h: 15, first: 0x21 },
];
const files = [];
(function walk(entries, prefix) {
  for (const e of entries) {
    if (e.dir) { if (e.name !== '.' && e.name !== '..') walk(EU.readDir(e.extent), prefix + e.name + '/'); }
    else files.push(prefix + e.name);
  }
})(EU.readDir(20), '');

for (const f of fonts) {
  for (const code of [0x41, 0x42]) {
    const g = glyph(f.data, f.first, f.w, f.h, code);
    console.log('\nFont ' + f.name + ' Glyph 0x' + code.toString(16) + ': ' + g.toString('hex'));
    let found = 0;
    for (const name of files) {
      let d; try { d = EU.readFile(name); } catch (e) { continue; }
      const i = d.indexOf(g);
      if (i >= 0) { console.log('  -> ' + name + ' @0x' + i.toString(16)); found++; }
    }
    if (!found) console.log('  (nicht gefunden)');
  }
}
