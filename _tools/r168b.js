// r168b.js — Die 16 Bankbereich-Referenzen (Code, der 0x2B9xxx..0x2Dxxxx anfasst)
const fs = require('fs');
const { makeFsm } = require('./iso_fs.js');
const EU = makeFsm(fs.readFileSync('Original_CD/Dark Savior (Europe) (Track 1).bin'));
const p4 = EU.readFile('D_SAVIOR/PROGRAM.004');
const BASE = 0x292000, SZ = p4.length;
const refs = [];
for (let o = 0; o + 4 <= SZ; o += 2) {
  const w = (p4[o] << 8) | p4[o + 1];
  if ((w & 0xF000) === 0xD000) {
    const tAddr = ((BASE + o + 4) & ~3) + (w & 0xFF) * 4;
    const tOff = tAddr - BASE;
    if (tOff >= 0 && tOff + 4 <= SZ) refs.push({ pc: o, value: p4.readUInt32BE(tOff) });
  }
}
const bank = refs.filter(r => r.value >= 0x2B9000 && r.value < 0x2D0000);
const byVal = new Map();
for (const r of bank) { if (!byVal.has(r.value)) byVal.set(r.value, []); byVal.get(r.value).push(r.pc); }
console.log('=== Bankbereich-Ziele (' + byVal.size + ') ===');
for (const [v, pcs] of [...byVal].sort((a, b) => a[0] - b[0])) {
  console.log('  0x' + v.toString(16) + '  von ' + pcs.length + ': ' + pcs.map(x => '0x' + x.toString(16)).join(' '));
}
// Auch: Ziele im Bereich 0x002D0000+ (Dialogpuffer) und 0x0029/0x002A (eigene Daten)
const dl = refs.filter(r => r.value >= 0x2D0000 && r.value < 0x2E0000);
const dlm = new Map();
for (const r of dl) { if (!dlm.has(r.value)) dlm.set(r.value, []); dlm.get(r.value).push(r.pc); }
console.log('');
console.log('=== Ziele 0x2D0000-0x2E0000 (Dialogpuffer-Bereich): ' + dlm.size + ' ===');
for (const [v, pcs] of [...dlm].sort((a, b) => a[0] - b[0])) console.log('  0x' + v.toString(16) + '  von ' + pcs.length + ': ' + pcs.slice(0, 8).map(x => '0x' + x.toString(16)).join(' '));
