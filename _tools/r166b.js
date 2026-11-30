// r166b.js — Validierung: 256 Eintraege pro Gruppe?
const fs = require('fs');
const { makeFsm } = require('./iso_fs.js');
const EU = makeFsm(fs.readFileSync('Original_CD/Dark Savior (Europe) (Track 1).bin'));

for (const nm of ['507', '508', '509', '517']) {
  const b = EU.readFile('D_SAVIOR/PROGRAM.' + nm);
  const bank = b.readUInt32BE(4) - 0x2B9000;
  const tsize = b.readUInt16BE(bank);
  const nGroups = (tsize - 2) / 2;
  const groups = [];
  for (let i = 0; i < nGroups; i++) groups.push(bank + b.readUInt16BE(bank + 2 + i * 2));
  const start = bank + tsize;
  console.log('=== PROGRAM.' + nm + '  Bank@0x' + bank.toString(16) + ', Tab=0x' + tsize.toString(16) + ', Eintraege ab 0x' + start.toString(16) + ' ===');
  console.log('  Gruppen-Offsets (absolut): ' + groups.map(g => '0x' + g.toString(16)).join(' '));
  // Walker
  const idxAt = new Map();
  let o = start, n = 0;
  const marks = [];
  while (o + 1 <= b.length && n < 20000) {
    const L = b[o];
    if (o + 1 + L > b.length) { console.log('  ! Abbruch bei Eintrag ' + n + ' @0x' + o.toString(16) + ' Laenge ' + L); break; }
    idxAt.set(o, n);
    marks.push({ n, o, L });
    o += 1 + L; n++;
  }
  console.log('  Eintraege gesamt: ' + n + ', Ende 0x' + o.toString(16) + ' (Datei 0x' + b.length.toString(16) + ')');
  for (const g of groups) {
    const k = idxAt.get(g);
    console.log('    Gruppe @0x' + g.toString(16) + ' -> ' + (k === undefined ? 'KEIN Eintragsbeginn!' : 'Eintrag #' + k + (k % 256 === 0 ? '  <== Vielfaches von 256  OK' : '')));
  }
  // Statistik
  const lens = marks.map(m => m.L);
  const avg = lens.reduce((a, x) => a + x, 0) / lens.length;
  console.log('  Laengen: min=' + Math.min(...lens) + ' max=' + Math.max(...lens) + ' avg=' + avg.toFixed(1));
}
