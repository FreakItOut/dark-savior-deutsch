// cpkptrs.js — Die CPK-Pointer-Tabelle lesen (die Funktions-Adressen!) + die Basis-Berechnung
const fs = require('fs');
const path = require('path');
const { makeFsm } = require('./iso_fs');
const ROOT = path.resolve(__dirname, '..');
const eu = makeFsm(fs.readFileSync(path.join(ROOT, 'Original_CD', 'Dark Savior (Europe) (Track 1).bin')));
const b = eu.readFile('0BOOT.BIN');

// Die Pointer-DWords @0x7150, 0x7154, 0x712c (die File-Offsets)
for (const off of [0x712c, 0x7150, 0x7154]) {
  const v = (b[off] << 24) | (b[off+1] << 16) | (b[off+2] << 8) | b[off+3];
  console.log('Pointer @0x' + off.toString(16) + ' = 0x' + v.toString(16).padStart(8, '0') + ' (' + v + ')');
}
// Die üblichen Saturn-Basen: die Work-RAM-H = 0x06000000, die Work-RAM-L = 0x00200000
// Wenn der 0BOOT @0x06000000 geladen wird: die File-Offset = die RAM-Adresse - 0x06000000
// Die Pointer-Werte = die RAM-Adressen → die File-Offsets = (wert - base)
for (const base of [0x06000000, 0x00200000, 0x06001000, 0x06000400]) {
  console.log('\n--- Bei der Load-Basis 0x' + base.toString(16) + ':');
  for (const off of [0x7150, 0x7154]) {
    const v = (b[off] << 24) | (b[off+1] << 16) | (b[off+2] << 8) | b[off+3];
    const fileOff = v - base;
    if (fileOff >= 0 && fileOff < b.length) {
      console.log('  Pointer @0x' + off.toString(16) + ' → die File-Offset 0x' + fileOff.toString(16) + ' (' + fileOff + ')');
      // die ersten 16 Bytes dort dumpen
      let s = '    ';
      for (let k = 0; k < 16; k++) s += b[fileOff + k].toString(16).padStart(2, '0') + ' ';
      console.log(s);
    } else {
      console.log('  Pointer @0x' + off.toString(16) + ' = 0x' + v.toString(16) + ' → OUT OF RANGE (die Basis falsch?)');
    }
  }
}
