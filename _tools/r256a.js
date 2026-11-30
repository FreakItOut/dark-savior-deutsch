// r256a.js — PROGRAM.506: Tabelle und Zeiger davor
const fs = require('fs');
const { makeFsm } = require('./iso_fs.js');
const EU = makeFsm(fs.readFileSync('Original_CD/Dark Savior (Europe) (Track 1).bin'));
const FR = makeFsm(fs.readFileSync('_work/fr_track1.bin'));
const a = EU.readFile('D_SAVIOR/PROGRAM.506');
const b = FR.readFile('D_SAVIOR/PROGRAM.506');
console.log('EU 0x24c00..0x24d10:');
for (let p = 0x24c00; p < 0x24d10; p += 16) {
  const r = a.slice(p, p + 16);
  console.log('  ' + p.toString(16) + '  ' + [...r].map(x => x.toString(16).padStart(2, '0')).join(' ') + '  ' + [...r].map(x => (x >= 32 && x < 127) ? String.fromCharCode(x) : '.').join(''));
}
console.log('\nFR 0x24c00..0x24d10:');
for (let p = 0x24c00; p < 0x24d10; p += 16) {
  const r = b.slice(p, p + 16);
  console.log('  ' + p.toString(16) + '  ' + [...r].map(x => x.toString(16).padStart(2, '0')).join(' ') + '  ' + [...r].map(x => (x >= 32 && x < 127) ? String.fromCharCode(x) : '.').join(''));
}
// Zeiger auf den Textbereich suchen (Basis 0x2B9000)
console.log('\nZeiger im File, die auf 0x24C00..0x26000 (Basis 0x2B9000) zeigen:');
for (const [tag, d] of [['EU', a], ['FR', b]]) {
  const hits = [];
  for (let o = 0; o + 4 <= d.length; o += 2) {
    const v = d.readUInt32BE(o);
    const off = v - 0x2B9000;
    if (off >= 0x24000 && off < 0x26000) hits.push('0x' + o.toString(16) + '->0x' + off.toString(16));
  }
  console.log(' ' + tag + ': ' + (hits.slice(0, 20).join(' ') || '-') + (hits.length > 20 ? ' ...(' + hits.length + ')' : ''));
}
