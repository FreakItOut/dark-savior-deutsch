// r660a.js — Bank-Ladekoepfe im Buch-State suchen (welche Bank ist geladen?)
const fs = require('fs');
const { makeFsm } = require('./iso_fs.js');
const F = makeFsm(fs.readFileSync('Original_CD/Dark Savior (Europe) (Track 1).bin'));
const wl = fs.readFileSync('_work/buch2_wraml_sw.bin');
const wh = fs.readFileSync('_work/buch2_wramh_sw.bin');
for (const n of ['507', '508', '509', '517']) {
  const d = F.readFile('D_SAVIOR/PROGRAM.' + n);
  const addr = d.readUInt32BE(4);
  console.log('PROGRAM.' + n + ': Ladeadresse u32@4 = 0x' + addr.toString(16));
  // Kopf 32 B suchen
  for (const [tag, w] of [['L', wl], ['H', wh]]) {
    const i = w.indexOf(d.slice(0, 32));
    if (i >= 0) console.log('   Kopf in WRAM-' + tag + ' @0x' + i.toString(16));
  }
  // auch: nur die Gruppen-Tabelle (ab bankOff)
  const bankOff = addr - 0x2b9000;
  if (bankOff >= 0 && bankOff < d.length) {
    const grp = d.slice(bankOff, bankOff + 16);
    for (const [tag, w] of [['L', wl], ['H', wh]]) {
      const i = w.indexOf(grp);
      if (i >= 0) console.log('   Gruppentabelle in WRAM-' + tag + ' @0x' + i.toString(16));
    }
  }
}
