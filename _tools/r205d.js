// r205d.js — Kandidat rendern: Leerzeichen + 26 Glyphen
const fs = require('fs');
const { makeFsm } = require('./iso_fs.js');
const EU = makeFsm(fs.readFileSync('Original_CD/Dark Savior (Europe) (Track 1).bin'));
const name = process.argv[2];
const base = parseInt(process.argv[3], 16);
const B = EU.readFile(name);
const rows = [];
for (let g = 1; g <= 26; g++) {
  const r = [];
  for (let y = 0; y < 8; y++) {
    let s = '';
    for (let b = 7; b >= 0; b--) s += (B[base + g * 8 + y] >> b) & 1 ? '#' : '.';
    r.push(s);
  }
  rows.push(r);
}
for (let y = 0; y < 8; y++) {
  let line = '';
  for (let g = 0; g < 26; g++) line += rows[g][y] + ' ';
  console.log(line);
}
console.log('A B C D E F G H I J K L M N O P Q R S T U V W X Y Z');
