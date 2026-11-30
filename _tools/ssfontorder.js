// ssfontorder.js — Die Font-Bank: Tile-Ordnungen x Offsets -> die lesbaren Glyphen
const fs = require('fs');
const path = require('path');
const { makeFsm } = require('./iso_fs');
const ROOT = path.resolve(__dirname, '..');
const eu = makeFsm(fs.readFileSync(path.join(ROOT, 'Original_CD', 'Dark Savior (Europe) (Track 1).bin')));
const F = eu.readFile('D_SAVIOR/PROGRAM.056');
const BASE = 237408;

function ch(n) { return n === 0xF ? ' ' : n <= 0x4 ? '#' : n <= 0x9 ? '+' : '.'; }

function cell16(addr, order) {
  const rows = [];
  for (let y = 0; y < 16; y++) {
    let l = '';
    for (let half = 0; half < 2; half++) {
      let tile;
      if (order === 'row') tile = addr + ((y < 8 ? 0 : 2) + half) * 32;      // [TL,TR,BL,BR]
      else tile = addr + (half * 2 + (y < 8 ? 0 : 1)) * 32;                  // [TL,BL,TR,BR]
      const yy = y % 8;
      for (let x = 0; x < 8; x++) {
        const b = F[tile + yy * 4 + (x >> 1)];
        l += ch((x & 1) ? (b & 0xF) : (b >> 4));
      }
    }
    rows.push(l);
  }
  return rows;
}
for (const off of [0, 2]) {
  for (const order of ['row', 'col']) {
    console.log('\n=== offset +' + off + ', Ordnung ' + order + ' (6 Zellen ab 0) ===');
    const cs = [];
    for (let c = 0; c < 6; c++) cs.push(cell16(BASE + off + c * 128, order));
    for (let y = 0; y < 16; y++) console.log(cs.map(c => c[y]).join(' '));
  }
}
