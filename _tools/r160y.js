// r160y.js — Sind die 4-Byte-Eintraege bei 0x1FC4 (Groesse,Offset)-Paare?
const fs = require('fs');
const { makeFsm } = require('./iso_fs.js');
const EU = makeFsm(fs.readFileSync('Original_CD/Dark Savior (Europe) (Track 1).bin'));
const b = EU.readFile('D_SAVIOR/PROGRAM.507');
const SZ = b.length;

function test(name, pairs) {
  let ok = 0, tot = 0;
  for (const [a, c] of pairs) {
    if (a === 0 && c === 0) continue;
    tot++;
    if (a + c <= SZ) ok++;
  }
  console.log(name + ': ' + ok + '/' + tot + ' passen (a+c<=0x' + SZ.toString(16) + ')');
}
const e = [];
for (let i = 0; i < 0x400; i += 4) e.push([b.readUInt16BE(0x1FC4 + i), b.readUInt16BE(0x1FC4 + i + 2)]);
console.log('Erste 24 Eintraege als (a,b):');
for (let i = 0; i < 24; i++) console.log('  [' + i + '] 0x' + e[i][0].toString(16).padStart(4, '0') + '  0x' + e[i][1].toString(16).padStart(4, '0') + '   sum=0x' + ((e[i][0] + e[i][1])).toString(16));
test('(a=Groesse, b=Offset)', e.map(x => [x[0], x[1]]));
test('(a=Offset, b=Groesse)', e.map(x => [x[1], x[0]]));

// Alle Eintraege der ganzen Datei als Paare pruefen (Hypothese Tabelle ab 0x1FC4 bis Dateiende)
const all = [];
for (let i = 0x1FC4; i + 4 <= SZ; i += 4) all.push([b.readUInt16BE(i), b.readUInt16BE(i + 2)]);
test('ganze Datei (Groesse,Offset)', all);
test('ganze Datei (Offset,Groesse)', all.map(x => [x[1], x[0]]));

// Alternative: sind es Zeiger relativ zu 0x2B9000? -> Wert*? 
console.log('=== Eintraege als u32: liegt einer im Dateibereich? ===');
let inRange = 0;
for (let i = 0x1FC4; i + 4 <= SZ; i += 4) {
  const v = b.readUInt32BE(i);
  if (v < SZ) inRange++;
}
console.log('u32 < Dateigroesse: ' + inRange + ' von ' + Math.floor((SZ - 0x1FC4) / 4));
