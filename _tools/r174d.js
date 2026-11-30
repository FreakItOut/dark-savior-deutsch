// r174d.js — Strukturtest: Parser muss exakt bis zum naechsten Offset laufen
const fs = require('fs');
const { makeFsm } = require('./iso_fs.js');
const EU = makeFsm(fs.readFileSync('Original_CD/Dark Savior (Europe) (Track 1).bin'));
const P4 = EU.readFile('D_SAVIOR/PROGRAM.004');
const T = 0x255DC;
const trees = [];
for (let i = 0; i < 132; i++) trees.push(P4.readUInt16BE(T + i * 2));

function test(leafBit, treeOrder, symBits, symOrder) {
  let ok = 0, tot = 0, overshoot = 0;
  for (let i = 0; i < 132; i++) {
    if (!trees[i]) continue;
    // naechster nicht-leerer Offset (in denselben Bereich)
    let next = null;
    for (let j = i + 1; j < 132; j++) if (trees[j] > trees[i]) { next = trees[j]; break; }
    if (next === null) next = trees[i] + 0x1000;
    tot++;
    let ptr = T + trees[i], mask = 0x80, bits = 0;
    const bit = () => {
      if (ptr >= P4.length) return -1;
      const b = P4[ptr];
      const v = (b & mask) ? 1 : 0;
      if (treeOrder === 'msb') { mask >>= 1; if (mask === 0) { mask = 0x80; ptr++; } }
      else { const was = mask; mask = (mask === 1) ? 0x80 : (mask >> 1); if (was === 1) ptr++; }
      bits++;
      return v;
    };
    let count = 0, bad = false;
    function node() {
      if (++count > 5000) { bad = true; return; }
      const b = bit();
      if (b < 0) { bad = true; return; }
      if (b === leafBit) {
        for (let k = 0; k < symBits; k++) if (bit() < 0) { bad = true; return; }
        return;
      }
      node();
      if (bad) return;
      node();
    }
    node();
    const end = ptr - T;
    if (!bad && end === next) ok++;
    else if (!bad && end > next) overshoot++;
  }
  return { ok, tot, overshoot };
}
console.log('leafBit treeOrder symBits  exakt  /gesamt  overshoot');
for (const leafBit of [0, 1])
  for (const treeOrder of ['msb', 'lsb'])
    for (const symBits of [0, 8])
      for (const symOrder of ['msb']) {
        const r = test(leafBit, treeOrder, symBits, symOrder);
        console.log('   ' + leafBit + '     ' + treeOrder + '     ' + symBits + '     ' + String(r.ok).padStart(4) + '  / ' + r.tot + '   ' + r.overshoot);
      }
