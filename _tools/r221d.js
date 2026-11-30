// r221d.js — Bank-Dateien: weitere Tabellen / Restbereiche
const fs = require('fs');
const { makeFsm } = require('./iso_fs.js');
const F = makeFsm(fs.readFileSync('Original_CD/Dark Savior (Europe) (Track 1).bin'));
for (const f of ['507', '509']) {
  const d = F.readFile('D_SAVIOR/PROGRAM.' + f);
  console.log('\n=== PROGRAM.' + f + '  ' + d.length + ' B');
  const base = d.readUInt32BE(4) - 0x2B9000;
  const tsize = d.readUInt16BE(base);
  const ng = (tsize - 2) / 2;
  let o = base + tsize;
  for (let g = 0; g < ng; g++) for (let i = 0; i < 256; i++) o += 1 + d[o];
  console.log('  Bankkopf 0x' + base.toString(16) + ' tsize=' + tsize + '  Textdaten enden bei 0x' + o.toString(16) + '  Rest: ' + (d.length - o) + ' B');
  // 4-Byte-Werte im Bankbereich, die nach 0x2B9000 zeigen
  const ptrs = [];
  for (let p = 0; p + 4 <= d.length; p += 4) {
    const v = d.readUInt32BE(p);
    if (v >= 0x2B9000 && v < 0x2B9000 + d.length) ptrs.push('0x' + p.toString(16) + '->0x' + v.toString(16));
  }
  console.log('  Zeiger in die Bank (' + ptrs.length + '): ' + ptrs.slice(0, 12).join(' '));
  // Restbereich Anfang
  for (let p = o; p < Math.min(o + 0x80, d.length); p += 16) {
    const row = d.slice(p, Math.min(p + 16, d.length));
    console.log('  ' + p.toString(16).padStart(6, '0') + '  ' + [...row].map(b => b.toString(16).padStart(2, '0')).join(' ') + '  ' + [...row].map(b => (b >= 32 && b < 127) ? String.fromCharCode(b) : '.').join(''));
  }
}
