// r370a.js — Steckt eine Baumtabelle in 0BOOT oder anderen Dateien?
const fs = require('fs');
const { makeFsm } = require('./iso_fs.js');
const EU = makeFsm(fs.readFileSync('Original_CD/Dark Savior (Europe) (Track 1).bin'));
const FR = makeFsm(fs.readFileSync('_work/fr_track1.bin'));
const euP4 = EU.readFile('D_SAVIOR/PROGRAM.004');
const frP4 = fs.readFileSync('_work/fr_PROGRAM004.bin');
const bootEU = fs.readFileSync('_work/0BOOT_eu.bin');
const bootFR = FR.readFile('0BOOT.BIN');
// Baumtabelle: 132 u16, erster Offset 0x14d, zweiter 0x169 (EU)
const needle = euP4.slice(0x255dc, 0x255dc + 24);
let i = bootEU.indexOf(needle);
console.log('EU-Baumtabelle-Anfang in 0BOOT(EU): ' + (i >= 0 ? '0x' + i.toString(16) : '-'));
const needleFR = frP4.slice(0x255dc, 0x255dc + 24);
i = bootEU.indexOf(needleFR);
console.log('FR-Baumtabelle-Anfang in 0BOOT(EU): ' + (i >= 0 ? '0x' + i.toString(16) : '-'));
i = bootFR.indexOf(needleFR);
console.log('FR-Baumtabelle-Anfang in 0BOOT(FR): ' + (i >= 0 ? '0x' + i.toString(16) : '-'));
// Terminator-Paar 00 83 in 0BOOT?
let n = 0;
for (let p = 0; p + 1 < bootEU.length; p++) if (bootEU[p] === 0 && bootEU[p + 1] === 0x83) n++;
console.log('00 83 Paare in 0BOOT: ' + n);
// Wo unterscheidet sich 0BOOT EU/FR am meisten? (Fenster 1 KB)
let best = 0, bestOff = 0;
for (let o = 0; o + 1024 < bootEU.length; o += 512) {
  let d = 0;
  for (let k = 0; k < 1024; k++) if (bootEU[o + k] !== bootFR[o + k]) d++;
  if (d > best) { best = d; bestOff = o; }
}
console.log('0BOOT groesster Unterschied: 0x' + bestOff.toString(16) + ' (' + best + '/1024)');
