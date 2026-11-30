// r265a.js — Wo liegen PROGRAM.002/003 im RAM, und was steht bei 0x2FB008?
const fs = require('fs');
const R = require('./ram_ss5.js');
const { makeFsm } = require('./iso_fs.js');
const F = makeFsm(fs.readFileSync('Deutsch_Patch/Dark Savior (Deutsch) (Track 1).bin'));
for (const f of ['002', '003', '005', '001']) {
  const d = F.readFile('D_SAVIOR/PROGRAM.' + f);
  let hit = -1;
  for (let o = 0; o + 32 <= d.length; o += 0x1000) {
    const pat = d.slice(o, o + 32);
    for (let a = 0x200000; a + 32 < R.BASE + R.size; a++) {
      let ok = true;
      for (let i = 0; i < 32; i++) if (R.ram8(a + i) !== pat[i]) { ok = false; break; }
      if (ok) { hit = a - o; break; }
    }
    if (hit >= 0) break;
  }
  console.log('PROGRAM.' + f + ' Basis im RAM: ' + (hit >= 0 ? '0x' + hit.toString(16) : 'nicht gefunden'));
}
console.log('\nRAM bei 0x2FB000:');
console.log(R.dump(0x2FB000, 0x80));
