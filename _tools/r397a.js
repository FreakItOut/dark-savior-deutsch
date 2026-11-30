// r397a.js — Breitentabellen der Schriften identifizieren und pruefen
const fs = require('fs');
const { makeFsm } = require('./iso_fs.js');
const F = makeFsm(fs.readFileSync('Deutsch_Patch/Dark Savior (Deutsch) (Track 1).bin'));
const P4 = F.readFile('D_SAVIOR/PROGRAM.004');
function dump(from, to) {
  for (let p = from; p < to; p += 16) {
    const vals = [];
    for (let k = 0; k < 16; k++) vals.push(P4[p + k].toString().padStart(3));
    console.log('  0x' + p.toString(16) + ': ' + vals.join(' '));
  }
}
console.log('Nach 8x12-Font (0x15774 + 94*12 = 0x' + (0x15774 + 94 * 12).toString(16) + '):');
dump(0x15bd0, 0x15c40);
console.log('\nNach 8x15-Font (0x15C3A + 99*15 = 0x' + (0x15c3a + 99 * 15).toString(16) + '):');
dump(0x16200, 0x16280);
// Test: Tabelle 8x12 ab 0x15bdc, 94 Eintraege
function testTable(start, count, first) {
  console.log('\nTabelle @0x' + start.toString(16) + ' (' + count + ' Eintraege ab 0x' + first.toString(16) + '):');
  const out = [];
  for (let i = 0; i < count; i++) out.push(String.fromCharCode(first + i) + ':' + P4[start + i]);
  console.log('  ' + out.join(' '));
}
testTable(0x15bdc, 94, 0x21);
testTable(0x16207, 99, 0x21);
