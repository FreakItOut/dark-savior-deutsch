// r205g.js — Font ab Basis mit Code-Beschriftung rendern
const fs = require('fs');
const { makeFsm } = require('./iso_fs.js');
const EU = makeFsm(fs.readFileSync('Original_CD/Dark Savior (Europe) (Track 1).bin'));
const name = process.argv[2];
const base = parseInt(process.argv[3], 16);
const fromCode = parseInt(process.argv[4], 16);
const toCode = parseInt(process.argv[5], 16);
const B = EU.readFile(name);
const glyph = code => {
  const off = base + (code - fromCode) * 16;
  const r = [];
  for (let y = 0; y < 16; y++) {
    let s = '';
    const v = B[off + y] || 0;
    for (let b = 7; b >= 0; b--) s += (v >> b) & 1 ? '#' : '.';
    r.push(s);
  }
  return r;
};
const codes = [];
for (let c = fromCode; c <= toCode; c++) codes.push(c);
const perLine = 13;
for (let s = 0; s < codes.length; s += perLine) {
  const part = codes.slice(s, s + perLine);
  console.log('--- Codes ' + part.map(c => '0x' + c.toString(16).padStart(2, '0')).join(' '));
  const rows = part.map(glyph);
  for (let y = 0; y < 16; y++) console.log('   ' + rows.map(r => r[y]).join(' '));
  console.log('    ' + part.map(c => c >= 32 && c < 127 ? String.fromCharCode(c).padEnd(8) : '?'.padEnd(8)).join(' '));
  console.log('');
}
