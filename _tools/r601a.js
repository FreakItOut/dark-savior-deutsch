// r601a.js - Literalpool um 0x29D1C4 lesen + Bereich 0x2A9B00/0x2AD9BA pruefen
const fs = require('fs');
const { makeFsm } = require('./iso_fs.js');
const F = makeFsm(fs.readFileSync('Original_CD/Dark Savior (Europe) (Track 1).bin'));
const d = F.readFile('D_SAVIOR/PROGRAM.004');
const BASE = 0x292000;
const rd = (ram, n = 4) => { const o = ram - BASE; return n === 4 ? d.readUInt32BE(o) : d.readUIntBE(o, n); };
console.log('--- Literale 0x29D1C4 ---');
for (let a = 0x29d220; a <= 0x29d230; a += 4) console.log('  0x' + a.toString(16) + ' -> 0x' + rd(a).toString(16));
console.log('\n--- Tabelle 0x2A9B00 (13 Zeiger) ---');
for (let i = 0; i < 13; i++) {
  const p = rd(0x2a9b00 + i * 4);
  const off = p - BASE;
  console.log('  [' + i + '] 0x' + p.toString(16) + ' (Datei 0x' + off.toString(16) + ')  u16[0]=0x' + d.readUInt16BE(off).toString(16) + '  u16[1]=0x' + d.readUInt16BE(off + 2).toString(16) + '  u16[2]=0x' + d.readUInt16BE(off + 4).toString(16));
}
console.log('\n--- Global 0x2FB005 Umgebung ---');
const g = 0x2fb005 - BASE;
console.log('  Bytes: ' + [...d.subarray(g - 16, g + 16)].map((x) => x.toString(16).padStart(2, '0')).join(' '));
