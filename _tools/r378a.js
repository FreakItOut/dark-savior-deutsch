// r378a.js — Kontrolle: Baumdaten liegen komplett VOR der Laufzeit-Stack-Zone
const fs = require('fs');
const { makeFsm } = require('./iso_fs.js');
const EU = makeFsm(fs.readFileSync('Original_CD/Dark Savior (Europe) (Track 1).bin'));
const DE = makeFsm(fs.readFileSync('Deutsch_Patch/Dark Savior (Deutsch) (Track 1).bin'));
const eu = EU.readFile('D_SAVIOR/PROGRAM.004');
const de = DE.readFile('D_SAVIOR/PROGRAM.004');
// letzte geaenderte Stelle im Bereich 0x25400..0x27000
let last = -1, n = 0;
for (let i = 0x20000; i < 0x27000; i++) if (eu[i] !== de[i]) { n++; last = i; }
console.log('Aenderungen 0x20000..0x27000: ' + n + ', letzte bei 0x' + last.toString(16));
console.log('Stack-Zone beginnt ca. 0x26150 - Sicherheitsabstand: ' + (0x26150 - last) + ' B');
// Baumtabelle und Baumbereich
let maxOff = 0;
for (let c = 0; c < 132; c++) maxOff = Math.max(maxOff, de.readUInt16BE(0x255dc + c * 2));
console.log('Groesster Baum-Offset: 0x' + maxOff.toString(16) + '  (Datei 0x' + (0x255dc + maxOff).toString(16) + ')');
console.log('Terminator: 0x' + de.readUInt16BE(0x256e4).toString(16));
// Umlaut-Glyphen vorhanden?
for (const [tag, start, h] of [['8x12', 0x15774, 12], ['8x15', 0x15c3a, 15]]) {
  let ok = 0;
  for (const code of [0x5b, 0x5c, 0x5d, 0x5e, 0x5f, 0x60, 0x7b]) {
    const o = start + (code - 0x21) * h;
    let bits = 0;
    for (let i = 0; i < h; i++) bits += de[o + i].toString(2).split('1').length - 1;
    if (bits) ok++;
  }
  console.log('Schrift ' + tag + ': ' + ok + '/7 Umlaut-Glyphen');
}
