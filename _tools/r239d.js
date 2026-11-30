// r239d.js — welche Disc steckt im Save State?
const fs = require('fs');
const { makeFsm } = require('./iso_fs.js');
const ram = fs.readFileSync('_work/ss5_othr.bin');
const EU = makeFsm(fs.readFileSync('Original_CD/Dark Savior (Europe) (Track 1).bin'));
const DE = makeFsm(fs.readFileSync('Deutsch_Patch/Dark Savior (Deutsch) (Track 1).bin'));
const FR = makeFsm(fs.readFileSync('_work/fr_track1.bin'));
function test(tag, F) {
  let hits = 0;
  for (const f of ['507', '508', '509', '517', '004']) {
    const B = F.readFile('D_SAVIOR/PROGRAM.' + f);
    for (const o of [0x1000, 0x4000, 0x9000, 0x20000, 0x256E4 >> 0, 0x3000]) {
      if (o + 24 > B.length) continue;
      const i = ram.indexOf(B.slice(o, o + 24));
      if (i >= 0) { console.log(tag + ' ' + f + '@0x' + o.toString(16) + ' -> RAM-Offset 0x' + i.toString(16)); hits++; }
    }
  }
  return hits;
}
console.log('EU-Treffer: ' + test('EU', EU));
console.log('DE-Treffer: ' + test('DE', DE));
console.log('FR-Treffer: ' + test('FR', FR));
// Anfang des Blocks
console.log('\nAnfang OTHR:');
for (let p = 0; p < 0x100; p += 16) {
  const row = ram.slice(p, p + 16);
  console.log(p.toString(16).padStart(6, '0') + '  ' + [...row].map(x => x.toString(16).padStart(2, '0')).join(' ') + '  ' + [...row].map(x => (x >= 32 && x < 127) ? String.fromCharCode(x) : '.').join(''));
}
